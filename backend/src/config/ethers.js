import { ethers } from "ethers";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function must(value, name) {
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

export function getProvider() {
  const rpcUrl = must(process.env.RPC_URL, "RPC_URL");
  return new ethers.JsonRpcProvider(rpcUrl);
}

export function getSigner() {
  const pk = must(process.env.PRIVATE_KEY, "PRIVATE_KEY");
  return new ethers.Wallet(pk, getProvider());
}

export function getContract() {
  const address = must(process.env.CONTRACT_ADDRESS, "CONTRACT_ADDRESS");

  // For MVP simplicity, keep ABI in backend/src/abi/SupplyChainTracker.json
  const abiPath = path.join(__dirname, "..", "abi", "SupplyChainTracker.json");
  const abiJson = JSON.parse(fs.readFileSync(abiPath, "utf8"));

  return new ethers.Contract(address, abiJson, getSigner());
}

