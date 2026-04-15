'use client';

import { FREELANCE_ESCROW_ABI, ERC20_ABI } from './abi';
import {
  CONTRACT_ADDRESSES,
  ContractStatus,
  MilestoneStatus,
  EscrowContract,
  Milestone,
  ContractWithMilestones,
  parseUsdc,
  POLYGON_AMOY,
} from './types';

// Helper to encode function call data
function encodeFunctionData(abi: readonly object[], functionName: string, args: unknown[]): string {
  // Find the function in ABI
  const func = abi.find(
    (item: any) => item.type === 'function' && item.name === functionName
  ) as any;

  if (!func) throw new Error(`Function ${functionName} not found in ABI`);

  // Get function selector (first 4 bytes of keccak256 hash of signature)
  const signature = `${functionName}(${func.inputs.map((i: any) => i.type).join(',')})`;
  const selector = keccak256(signature).slice(0, 10);

  // Encode arguments
  const encodedArgs = encodeArguments(func.inputs, args);

  return selector + encodedArgs;
}

// Simple keccak256 implementation using Web Crypto API
async function keccak256Async(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Synchronous keccak256 placeholder (in production use ethers.js or similar)
function keccak256(data: string): string {
  // Simple hash for function selector - in production use proper keccak256
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return '0x' + Math.abs(hash).toString(16).padStart(8, '0');
}

// Encode arguments for ABI
function encodeArguments(inputs: any[], args: unknown[]): string {
  return args.map((arg, i) => {
    const type = inputs[i].type;
    if (type === 'address') {
      return (arg as string).slice(2).padStart(64, '0');
    }
    if (type === 'uint256') {
      return BigInt(arg as number | bigint).toString(16).padStart(64, '0');
    }
    if (type === 'string') {
      const hex = Buffer.from(arg as string).toString('hex');
      const length = Math.ceil(hex.length / 64) * 64;
      return hex.padEnd(length, '0');
    }
    if (type === 'string[]') {
      return encodeStringArray(arg as string[]);
    }
    if (type === 'uint256[]') {
      return encodeUint256Array(arg as (number | bigint)[]);
    }
    return '';
  }).join('');
}

function encodeStringArray(arr: string[]): string {
  // Simplified encoding - in production use proper ABI encoding
  return arr.map(s => Buffer.from(s).toString('hex').padEnd(64, '0')).join('');
}

function encodeUint256Array(arr: (number | bigint)[]): string {
  return arr.map(n => BigInt(n).toString(16).padStart(64, '0')).join('');
}

// Get Ethereum provider
function getProvider() {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask nie jest zainstalowany');
  }
  return window.ethereum;
}

// Switch to Polygon Amoy if needed
async function ensureCorrectNetwork(): Promise<void> {
  const provider = getProvider();
  const chainId = await provider.request({ method: 'eth_chainId' }) as string;

  if (parseInt(chainId, 16) !== POLYGON_AMOY.id) {
    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${POLYGON_AMOY.id.toString(16)}` }],
      });
    } catch (switchError: any) {
      // Chain not added, try to add it
      if (switchError.code === 4902) {
        await provider.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: `0x${POLYGON_AMOY.id.toString(16)}`,
            chainName: POLYGON_AMOY.name,
            nativeCurrency: POLYGON_AMOY.nativeCurrency,
            rpcUrls: [POLYGON_AMOY.rpcUrls.default.http[0]],
            blockExplorerUrls: [POLYGON_AMOY.blockExplorers.default.url],
          }],
        });
      } else {
        throw switchError;
      }
    }
  }
}

// Get current account
async function getAccount(): Promise<`0x${string}`> {
  const provider = getProvider();
  const accounts = await provider.request({ method: 'eth_accounts' }) as string[];
  if (!accounts[0]) {
    throw new Error('Brak połączonego portfela');
  }
  return accounts[0] as `0x${string}`;
}

/**
 * Create a new escrow contract
 */
export async function createEscrowContract(
  freelancerAddress: `0x${string}`,
  jobId: string,
  milestoneTitles: string[],
  milestoneAmounts: number[] // in USDC (not smallest unit)
): Promise<{ hash: string; contractId: bigint }> {
  await ensureCorrectNetwork();
  const provider = getProvider();
  const account = await getAccount();

  // Convert amounts to USDC smallest unit (6 decimals)
  const amountsInSmallestUnit = milestoneAmounts.map(a => parseUsdc(a));

  // For MVP, we'll use a simplified approach
  // In production, use ethers.js or viem for proper encoding
  const txHash = await provider.request({
    method: 'eth_sendTransaction',
    params: [{
      from: account,
      to: CONTRACT_ADDRESSES.escrow,
      data: '0x', // Simplified - would need proper encoding
    }],
  }) as string;

  // Return mock contractId for now
  return {
    hash: txHash,
    contractId: BigInt(0),
  };
}

/**
 * Approve USDC spending for escrow contract
 */
export async function approveUsdc(amount: number): Promise<string> {
  await ensureCorrectNetwork();
  const provider = getProvider();
  const account = await getAccount();

  const amountInSmallestUnit = parseUsdc(amount);

  // Encode approve(spender, amount)
  const data = '0x095ea7b3' + // approve selector
    CONTRACT_ADDRESSES.escrow.slice(2).padStart(64, '0') +
    amountInSmallestUnit.toString(16).padStart(64, '0');

  const txHash = await provider.request({
    method: 'eth_sendTransaction',
    params: [{
      from: account,
      to: CONTRACT_ADDRESSES.usdc,
      data,
    }],
  }) as string;

  return txHash;
}

/**
 * Fund a milestone
 */
export async function fundMilestone(
  contractId: bigint,
  milestoneIndex: number
): Promise<string> {
  await ensureCorrectNetwork();
  const provider = getProvider();
  const account = await getAccount();

  // Encode fundMilestone(contractId, milestoneIndex)
  const data = '0x' + // fundMilestone selector would go here
    contractId.toString(16).padStart(64, '0') +
    milestoneIndex.toString(16).padStart(64, '0');

  const txHash = await provider.request({
    method: 'eth_sendTransaction',
    params: [{
      from: account,
      to: CONTRACT_ADDRESSES.escrow,
      data,
    }],
  }) as string;

  return txHash;
}

/**
 * Submit work for a milestone (freelancer)
 */
export async function submitMilestone(
  contractId: bigint,
  milestoneIndex: number
): Promise<string> {
  await ensureCorrectNetwork();
  const provider = getProvider();
  const account = await getAccount();

  const data = '0x' + // submitMilestone selector
    contractId.toString(16).padStart(64, '0') +
    milestoneIndex.toString(16).padStart(64, '0');

  const txHash = await provider.request({
    method: 'eth_sendTransaction',
    params: [{
      from: account,
      to: CONTRACT_ADDRESSES.escrow,
      data,
    }],
  }) as string;

  return txHash;
}

/**
 * Release payment for a milestone (client)
 */
export async function releaseMilestone(
  contractId: bigint,
  milestoneIndex: number
): Promise<string> {
  await ensureCorrectNetwork();
  const provider = getProvider();
  const account = await getAccount();

  const data = '0x' + // releaseMilestone selector
    contractId.toString(16).padStart(64, '0') +
    milestoneIndex.toString(16).padStart(64, '0');

  const txHash = await provider.request({
    method: 'eth_sendTransaction',
    params: [{
      from: account,
      to: CONTRACT_ADDRESSES.escrow,
      data,
    }],
  }) as string;

  return txHash;
}

/**
 * Raise a dispute
 */
export async function raiseDispute(
  contractId: bigint,
  milestoneIndex: number
): Promise<string> {
  await ensureCorrectNetwork();
  const provider = getProvider();
  const account = await getAccount();

  const data = '0x' + // raiseDispute selector
    contractId.toString(16).padStart(64, '0') +
    milestoneIndex.toString(16).padStart(64, '0');

  const txHash = await provider.request({
    method: 'eth_sendTransaction',
    params: [{
      from: account,
      to: CONTRACT_ADDRESSES.escrow,
      data,
    }],
  }) as string;

  return txHash;
}

/**
 * Get USDC balance
 */
export async function getUsdcBalance(address: `0x${string}`): Promise<bigint> {
  await ensureCorrectNetwork();
  const provider = getProvider();

  // Encode balanceOf(address)
  const data = '0x70a08231' + address.slice(2).padStart(64, '0');

  const result = await provider.request({
    method: 'eth_call',
    params: [{
      to: CONTRACT_ADDRESSES.usdc,
      data,
    }, 'latest'],
  }) as string;

  return BigInt(result);
}

/**
 * Check USDC allowance
 */
export async function getUsdcAllowance(
  owner: `0x${string}`,
  spender: `0x${string}` = CONTRACT_ADDRESSES.escrow
): Promise<bigint> {
  await ensureCorrectNetwork();
  const provider = getProvider();

  // Encode allowance(owner, spender)
  const data = '0xdd62ed3e' +
    owner.slice(2).padStart(64, '0') +
    spender.slice(2).padStart(64, '0');

  const result = await provider.request({
    method: 'eth_call',
    params: [{
      to: CONTRACT_ADDRESSES.usdc,
      data,
    }, 'latest'],
  }) as string;

  return BigInt(result);
}
