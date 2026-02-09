# Blockchain-Based Supply Chain Provenance & Anomaly Detection

Hackathon-grade MVP: **Solidity + Hardhat + Node/Express + MongoDB + React/Tailwind**, with QR-based consumer verification.

## Repo structure

```
the-ackermans/
  contracts/
    SupplyChainTracker.sol
  scripts/
    deploy.js          # Hardhat deploy to localhost
    copy-abi.js         # Copy ABI to backend
  backend/
    src/
  frontend/
    src/
  hardhat.config.js
  HARDHAT_LOCAL_GUIDE.md   # Full phased guide (Hardhat first, no MetaMask)
```

## Quick start – local (Hardhat, no MetaMask)

**See [HARDHAT_LOCAL_GUIDE.md](./HARDHAT_LOCAL_GUIDE.md)** for the full step-by-step (Phase 1–5). Short version:

1. **Install and compile (project root)**  
   `npm install` → `npm run compile` → `npm run copy-abi`

2. **Start local chain**  
   `npm run node` (leave running)

3. **Deploy contract**  
   In another terminal: `npm run deploy:local`  
   Copy the printed `CONTRACT_ADDRESS` and `PRIVATE_KEY` into `backend/.env`. Use `backend/.env.example` as a template.

4. **Backend**  
   From `backend/`: `npm install` → `npm run dev`

5. **Frontend**  
   From `frontend/`: `npm install` → `npm run dev`

Frontend talks only to the backend; the backend uses Hardhat’s default account (private key in `.env`) to sign transactions. No MetaMask needed for local testing.

## Notes

- **Source of truth** is the blockchain (contract state + events).
- Backend indexes chain events into MongoDB and can run anomaly detection.
- For testnet/MetaMask later, see **Phase 5** in [HARDHAT_LOCAL_GUIDE.md](./HARDHAT_LOCAL_GUIDE.md).

