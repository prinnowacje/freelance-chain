// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title FreelanceEscrow
 * @notice Escrow contract for freelance marketplace with milestone-based payments
 * @dev Uses USDC as payment token on Polygon Amoy testnet
 */
contract FreelanceEscrow is ReentrancyGuard {
    using SafeERC20 for IERC20;

    // USDC token address (Polygon Amoy testnet)
    IERC20 public immutable usdc;

    // Contract states
    enum ContractStatus {
        Created,      // Contract created, awaiting funding
        Active,       // Contract funded and work in progress
        Completed,    // All milestones completed
        Disputed,     // Contract is in dispute
        Cancelled     // Contract cancelled
    }

    // Milestone states
    enum MilestoneStatus {
        Pending,      // Waiting for funding
        Funded,       // Funded, work can begin
        Submitted,    // Work submitted, awaiting approval
        Released,     // Payment released to freelancer
        Disputed      // Milestone disputed
    }

    struct Milestone {
        string title;
        uint256 amount;
        MilestoneStatus status;
    }

    struct Contract {
        address client;
        address freelancer;
        string jobId;           // Reference to off-chain job data
        uint256 totalAmount;
        uint256 releasedAmount;
        ContractStatus status;
        uint256 createdAt;
        uint256 milestoneCount;
    }

    // Storage
    mapping(uint256 => Contract) public contracts;
    mapping(uint256 => mapping(uint256 => Milestone)) public milestones;
    uint256 public contractCount;

    // Platform fee (2%)
    uint256 public constant PLATFORM_FEE_BPS = 200;
    address public feeRecipient;

    // Events
    event ContractCreated(
        uint256 indexed contractId,
        address indexed client,
        address indexed freelancer,
        string jobId,
        uint256 totalAmount
    );

    event MilestoneFunded(
        uint256 indexed contractId,
        uint256 indexed milestoneIndex,
        uint256 amount
    );

    event MilestoneSubmitted(
        uint256 indexed contractId,
        uint256 indexed milestoneIndex
    );

    event MilestoneReleased(
        uint256 indexed contractId,
        uint256 indexed milestoneIndex,
        uint256 amount,
        uint256 fee
    );

    event ContractCompleted(uint256 indexed contractId);

    event DisputeRaised(
        uint256 indexed contractId,
        uint256 indexed milestoneIndex,
        address raisedBy
    );

    event ContractCancelled(uint256 indexed contractId);

    // Errors
    error InvalidAddress();
    error InvalidAmount();
    error InvalidMilestones();
    error NotClient();
    error NotFreelancer();
    error NotParticipant();
    error InvalidContractStatus();
    error InvalidMilestoneStatus();
    error MilestoneNotFound();
    error TransferFailed();

    constructor(address _usdc, address _feeRecipient) {
        if (_usdc == address(0) || _feeRecipient == address(0)) {
            revert InvalidAddress();
        }
        usdc = IERC20(_usdc);
        feeRecipient = _feeRecipient;
    }

    /**
     * @notice Create a new escrow contract with milestones
     * @param _freelancer Address of the freelancer
     * @param _jobId Reference to off-chain job data
     * @param _milestoneTitles Array of milestone titles
     * @param _milestoneAmounts Array of milestone amounts in USDC (6 decimals)
     */
    function createContract(
        address _freelancer,
        string calldata _jobId,
        string[] calldata _milestoneTitles,
        uint256[] calldata _milestoneAmounts
    ) external returns (uint256 contractId) {
        if (_freelancer == address(0) || _freelancer == msg.sender) {
            revert InvalidAddress();
        }
        if (_milestoneTitles.length == 0 ||
            _milestoneTitles.length != _milestoneAmounts.length ||
            _milestoneTitles.length > 10) {
            revert InvalidMilestones();
        }

        uint256 totalAmount = 0;
        for (uint256 i = 0; i < _milestoneAmounts.length; i++) {
            if (_milestoneAmounts[i] == 0) revert InvalidAmount();
            totalAmount += _milestoneAmounts[i];
        }

        contractId = contractCount++;

        contracts[contractId] = Contract({
            client: msg.sender,
            freelancer: _freelancer,
            jobId: _jobId,
            totalAmount: totalAmount,
            releasedAmount: 0,
            status: ContractStatus.Created,
            createdAt: block.timestamp,
            milestoneCount: _milestoneTitles.length
        });

        for (uint256 i = 0; i < _milestoneTitles.length; i++) {
            milestones[contractId][i] = Milestone({
                title: _milestoneTitles[i],
                amount: _milestoneAmounts[i],
                status: MilestoneStatus.Pending
            });
        }

        emit ContractCreated(
            contractId,
            msg.sender,
            _freelancer,
            _jobId,
            totalAmount
        );
    }

    /**
     * @notice Fund a specific milestone
     * @param _contractId Contract ID
     * @param _milestoneIndex Index of the milestone to fund
     */
    function fundMilestone(
        uint256 _contractId,
        uint256 _milestoneIndex
    ) external nonReentrant {
        Contract storage c = contracts[_contractId];
        if (msg.sender != c.client) revert NotClient();
        if (c.status != ContractStatus.Created && c.status != ContractStatus.Active) {
            revert InvalidContractStatus();
        }
        if (_milestoneIndex >= c.milestoneCount) revert MilestoneNotFound();

        Milestone storage m = milestones[_contractId][_milestoneIndex];
        if (m.status != MilestoneStatus.Pending) revert InvalidMilestoneStatus();

        // Transfer USDC from client to contract
        usdc.safeTransferFrom(msg.sender, address(this), m.amount);

        m.status = MilestoneStatus.Funded;

        // Update contract status to Active if first funding
        if (c.status == ContractStatus.Created) {
            c.status = ContractStatus.Active;
        }

        emit MilestoneFunded(_contractId, _milestoneIndex, m.amount);
    }

    /**
     * @notice Freelancer submits work for a milestone
     * @param _contractId Contract ID
     * @param _milestoneIndex Index of the milestone
     */
    function submitMilestone(
        uint256 _contractId,
        uint256 _milestoneIndex
    ) external {
        Contract storage c = contracts[_contractId];
        if (msg.sender != c.freelancer) revert NotFreelancer();
        if (c.status != ContractStatus.Active) revert InvalidContractStatus();
        if (_milestoneIndex >= c.milestoneCount) revert MilestoneNotFound();

        Milestone storage m = milestones[_contractId][_milestoneIndex];
        if (m.status != MilestoneStatus.Funded) revert InvalidMilestoneStatus();

        m.status = MilestoneStatus.Submitted;

        emit MilestoneSubmitted(_contractId, _milestoneIndex);
    }

    /**
     * @notice Client releases payment for a completed milestone
     * @param _contractId Contract ID
     * @param _milestoneIndex Index of the milestone
     */
    function releaseMilestone(
        uint256 _contractId,
        uint256 _milestoneIndex
    ) external nonReentrant {
        Contract storage c = contracts[_contractId];
        if (msg.sender != c.client) revert NotClient();
        if (c.status != ContractStatus.Active) revert InvalidContractStatus();
        if (_milestoneIndex >= c.milestoneCount) revert MilestoneNotFound();

        Milestone storage m = milestones[_contractId][_milestoneIndex];
        if (m.status != MilestoneStatus.Funded && m.status != MilestoneStatus.Submitted) {
            revert InvalidMilestoneStatus();
        }

        // Calculate fee and payment
        uint256 fee = (m.amount * PLATFORM_FEE_BPS) / 10000;
        uint256 payment = m.amount - fee;

        // Update state before transfers
        m.status = MilestoneStatus.Released;
        c.releasedAmount += m.amount;

        // Transfer payment to freelancer
        usdc.safeTransfer(c.freelancer, payment);

        // Transfer fee to platform
        if (fee > 0) {
            usdc.safeTransfer(feeRecipient, fee);
        }

        emit MilestoneReleased(_contractId, _milestoneIndex, payment, fee);

        // Check if all milestones are released
        if (c.releasedAmount == c.totalAmount) {
            c.status = ContractStatus.Completed;
            emit ContractCompleted(_contractId);
        }
    }

    /**
     * @notice Raise a dispute for a milestone
     * @param _contractId Contract ID
     * @param _milestoneIndex Index of the disputed milestone
     */
    function raiseDispute(
        uint256 _contractId,
        uint256 _milestoneIndex
    ) external {
        Contract storage c = contracts[_contractId];
        if (msg.sender != c.client && msg.sender != c.freelancer) {
            revert NotParticipant();
        }
        if (c.status != ContractStatus.Active) revert InvalidContractStatus();
        if (_milestoneIndex >= c.milestoneCount) revert MilestoneNotFound();

        Milestone storage m = milestones[_contractId][_milestoneIndex];
        if (m.status != MilestoneStatus.Funded && m.status != MilestoneStatus.Submitted) {
            revert InvalidMilestoneStatus();
        }

        m.status = MilestoneStatus.Disputed;
        c.status = ContractStatus.Disputed;

        emit DisputeRaised(_contractId, _milestoneIndex, msg.sender);
    }

    /**
     * @notice Cancel contract and refund remaining funds (only if not started)
     * @param _contractId Contract ID
     */
    function cancelContract(uint256 _contractId) external nonReentrant {
        Contract storage c = contracts[_contractId];
        if (msg.sender != c.client) revert NotClient();
        if (c.status != ContractStatus.Created) revert InvalidContractStatus();

        c.status = ContractStatus.Cancelled;

        emit ContractCancelled(_contractId);
    }

    // View functions

    /**
     * @notice Get contract details
     */
    function getContract(uint256 _contractId) external view returns (
        address client,
        address freelancer,
        string memory jobId,
        uint256 totalAmount,
        uint256 releasedAmount,
        ContractStatus status,
        uint256 createdAt,
        uint256 milestoneCount
    ) {
        Contract storage c = contracts[_contractId];
        return (
            c.client,
            c.freelancer,
            c.jobId,
            c.totalAmount,
            c.releasedAmount,
            c.status,
            c.createdAt,
            c.milestoneCount
        );
    }

    /**
     * @notice Get milestone details
     */
    function getMilestone(
        uint256 _contractId,
        uint256 _milestoneIndex
    ) external view returns (
        string memory title,
        uint256 amount,
        MilestoneStatus status
    ) {
        Milestone storage m = milestones[_contractId][_milestoneIndex];
        return (m.title, m.amount, m.status);
    }

    /**
     * @notice Get all milestones for a contract
     */
    function getAllMilestones(uint256 _contractId) external view returns (
        string[] memory titles,
        uint256[] memory amounts,
        MilestoneStatus[] memory statuses
    ) {
        Contract storage c = contracts[_contractId];
        uint256 count = c.milestoneCount;

        titles = new string[](count);
        amounts = new uint256[](count);
        statuses = new MilestoneStatus[](count);

        for (uint256 i = 0; i < count; i++) {
            Milestone storage m = milestones[_contractId][i];
            titles[i] = m.title;
            amounts[i] = m.amount;
            statuses[i] = m.status;
        }
    }
}
