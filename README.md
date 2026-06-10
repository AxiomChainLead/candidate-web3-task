# Candidate Web3 Task

This is a candidate-only technical task for Blockchain Developer / Smart Contract Engineer applicants.

The project asks candidates to complete a small DeFi-style protected transfer flow using a local virtual ERC20 token, MetaMask, Solidity, Hardhat, and a responsive React frontend.

The app should run locally at:

```bash
http://localhost:3000/
```

## Expected time

2 to 3 hours.

## What candidates submit

Candidates must submit:

1. Their completed GitHub repository URL.
2. A screenshot of the completed frontend.
3. Any short notes about assumptions, security choices, or issues encountered.

If any problem blocks progress during the task, candidates should contact the hiring team as soon as possible.

## Quick start

Install dependencies first:

```bash
npm install
```

Start the local blockchain:

```bash
npm run dev:chain
```

In another terminal, deploy the contracts:

```bash
npm run deploy:local
```

Start the frontend:

```bash
npm run dev:frontend
```

Run contract tests:

```bash
npm run test:contracts
```

## Important notes

- Use the local Hardhat network only.
- The included token is a virtual test token and has no real-world value.
- Do not use mainnet or real user funds.
- Keep the project clean and candidate-focused.
- Do not commit `node_modules`, build folders, private keys, or local cache files.

See `docs/CANDIDATE_BRIEF.md` for the full task description.
