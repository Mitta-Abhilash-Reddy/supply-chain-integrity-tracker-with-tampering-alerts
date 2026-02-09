# Hardhat Local Setup – Supply Chain Tracking

This guide walks you through running the **entire system locally** using Hardhat’s built-in network and default accounts. No MetaMask or real wallets.

---

## Folder structure (after Hardhat setup)

```
the ackermans/
├── contracts/
│   └── SupplyChainTracker.sol    # Smart contract (batch + ownership + events)
├── scripts/
│   ├── deploy.js                 # Deploys contract to Hardhat network
│   └── copy-abi.js               # Copies compiled ABI to backend
├── backend/
│   ├── src/
│   │   ├── abi/
│   │   │   └── SupplyChainTracker.json   # ABI (from Hardhat compile + copy-abi)
│   │   ├── config/
│   │   │   └── ethers.js         # Connects to RPC using PRIVATE_KEY
│   │   └── routes/
│   │       └── supply.routes.js  # createBatch, transfer, getBatchDetails via API
│   └── .env                      # RPC_URL, CONTRACT_ADDRESS, PRIVATE_KEY
├── frontend/
│   └── src/                      # React UI – calls backend only
├── hardhat.config.js             # Hardhat config (Solidity 0.8.20, localhost)
├── package.json                  # Root: hardhat, compile, node, deploy scripts
└── HARDHAT_LOCAL_GUIDE.md        # This file
```

- **contracts/** – Single source of truth for on-chain logic.
- **scripts/deploy.js** – Deploys to `localhost` (or `hardhat` in-memory).
- **backend** – Talks to the chain via `ethers.js` using one of Hardhat’s accounts (private key in `.env`).
- **frontend** – Only talks to the backend API; no direct blockchain or MetaMask.

---

## PHASE 1: Smart contract (Hardhat)

### 1.1 What the contract does

- **Registers a product batch** with: `batchId`, `productName`, `manufacturer`, `originLocation`, `manufactureTimestamp`, and sets `currentOwner` to the caller.
- **Stores** each batch in a mapping and enforces unique `batchId`.
- **Allows ownership transfer** only by the current owner, with a role check (MANUFACTURER / DISTRIBUTOR / RETAILER) and increasing timestamps.
- **Emits events**: `BatchCreated`, `OwnershipTransferred`, etc., so the backend (or any client) can index history.

Only an address with the **MANUFACTURER** role can call `createBatch`. The **deployer** is given that role in the constructor, so the account that deploys is the first “manufacturer.”

### 1.2 Install and compile

From the **project root** (`the ackermans`):

```bash
npm install
npm run compile
```

- **compile** runs `hardhat compile`, which compiles `contracts/SupplyChainTracker.sol` and writes artifacts to `artifacts/`.
- If you see “Compiled 1 Solidity file successfully,” you’re good.

### 1.3 Copy ABI to backend

So the backend can call the contract, copy the compiled ABI into the backend once (and again after any contract change):

```bash
npm run copy-abi
```

This runs `scripts/copy-abi.js`, which reads `artifacts/.../SupplyChainTracker.json` and writes only the `abi` array to `backend/src/abi/SupplyChainTracker.json`.

### 1.4 Start local blockchain and deploy

**Terminal 1 – start Hardhat node (local chain):**

```bash
npm run node
```

Leave this running. You should see something like:

```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
...
```

- **Account #0** is the deployer and has the MANUFACTURER role after deployment.
- Use this account’s private key in the backend `.env` so the backend can create batches and transfer ownership.

**Terminal 2 – deploy the contract:**

```bash
npm run deploy:local
```

Sample output:

```
Deploying with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Account balance: 10000000000000000000000
SupplyChainTracker deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

--- Copy this to backend/.env ---
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
RPC_URL=http://127.0.0.1:8545
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

- **Contract address** – Put this in `backend/.env` as `CONTRACT_ADDRESS`.
- **RPC_URL** – `http://127.0.0.1:8545` (Hardhat node).
- **PRIVATE_KEY** – Account #0’s private key from the `npm run node` output (same as above). The backend uses this to sign transactions; no MetaMask involved.

You now have the contract running on the local chain and the address + key to use in the backend.

---

## PHASE 2: Backend integration

### 2.1 Connect backend to Hardhat

The backend uses **ethers.js** and reads from the environment:

- **RPC_URL** – e.g. `http://127.0.0.1:8545` (Hardhat node).
- **CONTRACT_ADDRESS** – from `npm run deploy:local`.
- **PRIVATE_KEY** – Hardhat account #0 (or any account you’ve given a role via `setRole`).

Create or edit `backend/.env`:

```env
PORT=5050
MONGODB_URI=mongodb://127.0.0.1:27017/ackermans_supplychain
JWT_SECRET=your-secret

RPC_URL=http://127.0.0.1:8545
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

Replace `CONTRACT_ADDRESS` with the address printed by `deploy:local`. Use the same `PRIVATE_KEY` as the deployer so the backend has the MANUFACTURER role.

### 2.2 How the backend signs transactions

- **Provider** – `new ethers.JsonRpcProvider(RPC_URL)` talks to the Hardhat node.
- **Signer** – `new ethers.Wallet(PRIVATE_KEY, provider)`.
- **Contract** – `new ethers.Contract(CONTRACT_ADDRESS, abi, signer)`.

When someone calls your API:

- **createBatch** – Backend calls `contract.createBatch(...)`. Ethers uses the **signer’s** private key to sign and send the transaction. The Hardhat node accepts it because that account has ETH and the MANUFACTURER role.
- **transferOwnership** – Same idea: backend calls `contract.transferOwnership(...)`; the signer must be the current owner and have the right role.

So: **the backend is a “robot” wallet**. No MetaMask, no user signing in the browser; one server key does all on-chain actions for your app.

### 2.3 Backend APIs (used by frontend)

- **POST /api/supply/batch** – Body: `batchId`, `productName`, `manufacturer`, `manufactureTimestamp`, `originLocation`. Backend calls `createBatch(...)` on the contract.
- **POST /api/supply/transfer** – Body: `batchId`, `to`, `timestamp`, `location`, `handlerRole`. Backend calls `transferOwnership(...)`.
- **GET /api/consumer/verify/:batchId** – Returns batch + transfers (from your DB or by reading the contract). Backend can use `contract.getBatch(batchId)` and `contract.getTransfers(batchId)` if you prefer to read from chain.

All of these use the same Hardhat account (PRIVATE_KEY) when running locally.

---

## PHASE 3: Frontend (no MetaMask yet)

- The **React app** only calls your **backend APIs** (e.g. `POST /api/supply/batch`, `GET /api/consumer/verify/:batchId`).
- It does **not** connect to the blockchain or MetaMask for creating batches or transferring ownership.
- You can run the frontend with `VITE_API_BASE_URL=http://localhost:5050` (or whatever your backend port is).

So for local testing: **backend = only part that talks to Hardhat**. Frontend stays as-is.

---

## PHASE 4: Verification and immutability

### 4.1 How immutability is ensured

- **On-chain state** – Batches and transfers are stored in the contract’s storage. Once a block is mined, history is fixed; no one can edit or delete past events.
- **Events** – `BatchCreated`, `OwnershipTransferred` are emitted and stored in the chain log. Even if you build an off-chain DB, the chain remains the source of truth.

### 4.2 How tampering is detected

- **Unique batchId** – Contract rejects duplicate `batchId` on create.
- **Timestamp order** – Transfers must have `timestamp > lastTransferTimestamp[batchId]`, so you can’t backdate.
- **Ownership** – Only `currentOwner` can transfer; role checks prevent wrong actors from moving batches.

If someone tries to fake a batch or change history, the contract reverts. Your backend can also compare DB state with `getBatch` / `getTransfers` to detect inconsistencies.

### 4.3 What is on-chain vs off-chain

- **On-chain**: batchId, productName, manufacturer (string), originLocation, manufactureTimestamp, currentOwner, and the list of transfers (from, to, timestamp, location, handlerRole). Events are on-chain too.
- **Off-chain**: Your MongoDB (or any DB) is a **cache/index** for fast queries and for anomaly detection. The **authoritative** data for “does this batch exist and what’s its history?” is the contract. Backend can re-sync from events or view functions.

---

## PHASE 5: MetaMask and testnet (later – do not implement yet)

When you move from Hardhat local to real users and testnet:

1. **Who signs**
   - Today: backend’s `PRIVATE_KEY` (Hardhat account #0) signs every tx.
   - With MetaMask: the **user’s** wallet (e.g. manufacturer) signs. So you’d either:
     - Send the tx payload to the frontend and call `provider.getSigner()` (connected MetaMask), or
     - Have the backend use a “relayer” pattern where the user signs a message and the backend submits with a different key (more complex).

2. **Deployment**
   - Deploy the same `SupplyChainTracker.sol` to **Sepolia** (or another testnet) with Hardhat: add a `sepolia` network in `hardhat.config.js`, set `SEPOLIA_RPC_URL` and `PRIVATE_KEY` (deployer wallet), run `hardhat run scripts/deploy.js --network sepolia`. Then point backend and frontend to the new contract address and RPC.

3. **Ownership and roles**
   - Each manufacturer/distributor/retailer is an **address** (their MetaMask). You’ll call `setRole(manufacturerAddress, 1)` etc. from the contract owner so that only those addresses can create batches or transfer.

4. **Frontend**
   - Add “Connect wallet” (e.g. MetaMask), read `user’s address`, and pass it to the backend so the backend knows “current user = this address.” Backend may still submit txs on behalf of users (with their signed approval) or you move signing to the browser (ethers + `window.ethereum`).

5. **Environment**
   - Replace `RPC_URL=http://127.0.0.1:8545` with a Sepolia RPC URL.
   - Replace `CONTRACT_ADDRESS` with the Sepolia deployment address.
   - `PRIVATE_KEY` might become a “relayer” key or be removed if all signing is in the browser.

You don’t need to do any of this until you’re ready to leave local testing.

---

## Quick reference – run everything locally

1. **Terminal 1 – Hardhat node**
   ```bash
   npm run node
   ```

2. **Terminal 2 – Deploy (once per node start)**
   ```bash
   npm run deploy:local
   ```
   Copy `CONTRACT_ADDRESS` (and optionally `PRIVATE_KEY`) into `backend/.env`.

3. **Terminal 3 – Backend**
   ```bash
   cd backend && npm install && npm run dev
   ```

4. **Terminal 4 – Frontend**
   ```bash
   cd frontend && npm install && npm run dev
   ```

5. **Create a batch** in the UI (Manufacturer dashboard). The backend will sign with the Hardhat account and the batch will appear on the local chain and in your app.

No MetaMask, no real ETH – everything stays on the Hardhat local network.
