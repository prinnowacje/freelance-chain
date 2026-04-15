// FreelanceEscrow Contract ABI
// Generated from contracts/FreelanceEscrow.sol

export const FREELANCE_ESCROW_ABI = [
  // Constructor
  {
    inputs: [
      { name: '_usdc', type: 'address' },
      { name: '_feeRecipient', type: 'address' },
    ],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },

  // Read functions
  {
    inputs: [],
    name: 'contractCount',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '', type: 'uint256' }],
    name: 'contracts',
    outputs: [
      { name: 'client', type: 'address' },
      { name: 'freelancer', type: 'address' },
      { name: 'jobId', type: 'string' },
      { name: 'totalAmount', type: 'uint256' },
      { name: 'releasedAmount', type: 'uint256' },
      { name: 'status', type: 'uint8' },
      { name: 'createdAt', type: 'uint256' },
      { name: 'milestoneCount', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '_contractId', type: 'uint256' }],
    name: 'getContract',
    outputs: [
      { name: 'client', type: 'address' },
      { name: 'freelancer', type: 'address' },
      { name: 'jobId', type: 'string' },
      { name: 'totalAmount', type: 'uint256' },
      { name: 'releasedAmount', type: 'uint256' },
      { name: 'status', type: 'uint8' },
      { name: 'createdAt', type: 'uint256' },
      { name: 'milestoneCount', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: '_contractId', type: 'uint256' },
      { name: '_milestoneIndex', type: 'uint256' },
    ],
    name: 'getMilestone',
    outputs: [
      { name: 'title', type: 'string' },
      { name: 'amount', type: 'uint256' },
      { name: 'status', type: 'uint8' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '_contractId', type: 'uint256' }],
    name: 'getAllMilestones',
    outputs: [
      { name: 'titles', type: 'string[]' },
      { name: 'amounts', type: 'uint256[]' },
      { name: 'statuses', type: 'uint8[]' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'usdc',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'feeRecipient',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'PLATFORM_FEE_BPS',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },

  // Write functions
  {
    inputs: [
      { name: '_freelancer', type: 'address' },
      { name: '_jobId', type: 'string' },
      { name: '_milestoneTitles', type: 'string[]' },
      { name: '_milestoneAmounts', type: 'uint256[]' },
    ],
    name: 'createContract',
    outputs: [{ name: 'contractId', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: '_contractId', type: 'uint256' },
      { name: '_milestoneIndex', type: 'uint256' },
    ],
    name: 'fundMilestone',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: '_contractId', type: 'uint256' },
      { name: '_milestoneIndex', type: 'uint256' },
    ],
    name: 'submitMilestone',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: '_contractId', type: 'uint256' },
      { name: '_milestoneIndex', type: 'uint256' },
    ],
    name: 'releaseMilestone',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: '_contractId', type: 'uint256' },
      { name: '_milestoneIndex', type: 'uint256' },
    ],
    name: 'raiseDispute',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: '_contractId', type: 'uint256' }],
    name: 'cancelContract',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },

  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'contractId', type: 'uint256' },
      { indexed: true, name: 'client', type: 'address' },
      { indexed: true, name: 'freelancer', type: 'address' },
      { indexed: false, name: 'jobId', type: 'string' },
      { indexed: false, name: 'totalAmount', type: 'uint256' },
    ],
    name: 'ContractCreated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'contractId', type: 'uint256' },
      { indexed: true, name: 'milestoneIndex', type: 'uint256' },
      { indexed: false, name: 'amount', type: 'uint256' },
    ],
    name: 'MilestoneFunded',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'contractId', type: 'uint256' },
      { indexed: true, name: 'milestoneIndex', type: 'uint256' },
    ],
    name: 'MilestoneSubmitted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'contractId', type: 'uint256' },
      { indexed: true, name: 'milestoneIndex', type: 'uint256' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: false, name: 'fee', type: 'uint256' },
    ],
    name: 'MilestoneReleased',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [{ indexed: true, name: 'contractId', type: 'uint256' }],
    name: 'ContractCompleted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'contractId', type: 'uint256' },
      { indexed: true, name: 'milestoneIndex', type: 'uint256' },
      { indexed: false, name: 'raisedBy', type: 'address' },
    ],
    name: 'DisputeRaised',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [{ indexed: true, name: 'contractId', type: 'uint256' }],
    name: 'ContractCancelled',
    type: 'event',
  },

  // Errors
  { inputs: [], name: 'InvalidAddress', type: 'error' },
  { inputs: [], name: 'InvalidAmount', type: 'error' },
  { inputs: [], name: 'InvalidMilestones', type: 'error' },
  { inputs: [], name: 'NotClient', type: 'error' },
  { inputs: [], name: 'NotFreelancer', type: 'error' },
  { inputs: [], name: 'NotParticipant', type: 'error' },
  { inputs: [], name: 'InvalidContractStatus', type: 'error' },
  { inputs: [], name: 'InvalidMilestoneStatus', type: 'error' },
  { inputs: [], name: 'MilestoneNotFound', type: 'error' },
  { inputs: [], name: 'TransferFailed', type: 'error' },
] as const;

// ERC20 ABI (minimal for USDC approval)
export const ERC20_ABI = [
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;
