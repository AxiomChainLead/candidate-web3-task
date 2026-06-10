# Candidate Brief: Secure Virtual Token Transfer

## Background

You are building a small Web3 feature for a DeFi product. Users should be able to connect a wallet, claim local virtual tokens, create protected token transfers, and allow the intended recipient to claim the transfer using a secret.

This task is intentionally small, but it tests real skills needed in production smart contract work: safe ERC20 handling, access control, event design, replay protection, deadline handling, frontend wallet integration, and clear engineering judgement.

## Goal

Complete the protected transfer flow for a virtual ERC20 token called `MockUSD` (`mUSD`).

A sender should be able to lock tokens into a transfer contract. A recipient should later claim the tokens by providing the correct secret before the expiry time. If the transfer expires, the sender should be able to refund it.

## Required functionality

### Smart contracts

Complete `backend/contracts/SecureTransferVault.sol` so that it supports:

1. Creating a protected transfer.
2. Claiming a protected transfer using the correct secret.
3. Refunding an expired transfer.
4. Emitting useful events for frontend indexing.
5. Preventing double claims and double refunds.
6. Handling ERC20 transfers safely.
7. Protecting against obvious reentrancy and access-control issues.
8. Clear revert messages or custom errors.

### Frontend

Complete or improve the React frontend so that a reviewer can:

1. Open `http://localhost:3000/`.
2. Connect MetaMask or a similar injected EVM wallet.
3. See the connected wallet address and current chain.
4. Claim local `mUSD` test tokens from the faucet contract.
5. Create a protected transfer.
6. Claim a protected transfer.
7. Refund an expired transfer.
8. View clear UI states for loading, success, and errors.

### Testing

Add or update Hardhat tests that cover at least:

1. Successful transfer creation.
2. Successful claim with the right secret.
3. Rejection with the wrong secret.
4. Rejection of a second claim.
5. Refund after expiry.
6. Rejection of refund before expiry.
7. At least one edge case related to amount, recipient, token, or deadline.

## Suggested approach

- Keep the contract simple and secure.
- Use local Hardhat accounts and a local MetaMask network.
- Use `ethers` for frontend contract calls.
- You may use OpenZeppelin libraries where helpful.
- Prefer clarity over over-engineering.

## Evaluation criteria

We will review:

- Solidity correctness and security.
- Test coverage and edge-case thinking.
- Gas/storage awareness.
- Frontend wallet integration quality.
- Code readability and maintainability.
- Communication in the final notes.

## Submission

Submit your completed GitHub repository URL and a screenshot of the completed frontend as soon as possible after finishing the task.
