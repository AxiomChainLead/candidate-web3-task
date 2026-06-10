// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title SecureTransferVault
/// @notice Candidate task: complete the protected ERC20 transfer flow.
/// @dev Transfers should be locked by a sender and claimed by the intended recipient using a secret.
contract SecureTransferVault is ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum TransferStatus {
        Unknown,
        Created,
        Claimed,
        Refunded
    }

    struct ProtectedTransfer {
        address sender;
        address recipient;
        address token;
        uint256 amount;
        bytes32 secretHash;
        uint64 deadline;
        TransferStatus status;
    }

    uint256 public nextTransferId = 1;
    mapping(uint256 => ProtectedTransfer) public transfers;

    event TransferCreated(
        uint256 indexed transferId,
        address indexed sender,
        address indexed recipient,
        address token,
        uint256 amount,
        bytes32 secretHash,
        uint64 deadline
    );

    event TransferClaimed(uint256 indexed transferId, address indexed recipient, bytes32 secretHash);
    event TransferRefunded(uint256 indexed transferId, address indexed sender);

    error InvalidRecipient();
    error InvalidToken();
    error InvalidAmount();
    error InvalidDeadline();
    error TransferNotFound();
    error NotRecipient();
    error NotSender();
    error TransferExpired();
    error TransferNotExpired();
    error TransferAlreadyFinalised();
    error InvalidSecret();

    function createTransfer(
        address recipient,
        address token,
        uint256 amount,
        bytes32 secretHash,
        uint64 deadline
    ) external nonReentrant returns (uint256 transferId) {
        // TODO: Candidate implementation.
        // Requirements:
        // - recipient must not be zero and must not be msg.sender.
        // - token must not be zero.
        // - amount must be greater than zero.
        // - deadline must be in the future.
        // - move `amount` of `token` from msg.sender into this vault using SafeERC20.
        // - store the transfer with Created status.
        // - increment nextTransferId exactly once.
        // - emit TransferCreated.
        revert("TODO_CREATE_TRANSFER");
    }

    function claimTransfer(uint256 transferId, string calldata secret) external nonReentrant {
        // TODO: Candidate implementation.
        // Requirements:
        // - transfer must exist.
        // - only the intended recipient can claim.
        // - transfer must still be Created.
        // - transfer must not be expired.
        // - keccak256(abi.encodePacked(secret)) must match the stored secretHash.
        // - mark as Claimed before transferring tokens.
        // - send tokens to recipient using SafeERC20.
        // - emit TransferClaimed.
        revert("TODO_CLAIM_TRANSFER");
    }

    function refundTransfer(uint256 transferId) external nonReentrant {
        // TODO: Candidate implementation.
        // Requirements:
        // - transfer must exist.
        // - only sender can refund.
        // - transfer must still be Created.
        // - current timestamp must be greater than or equal to deadline.
        // - mark as Refunded before transferring tokens.
        // - send tokens back to sender using SafeERC20.
        // - emit TransferRefunded.
        revert("TODO_REFUND_TRANSFER");
    }
}
