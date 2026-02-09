import "dotenv/config";
import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    console.log("--- Verifying Backend Signer Role ---");
    console.log(`RPC_URL: ${process.env.RPC_URL}`);
    console.log(`CONTRACT_ADDRESS: ${process.env.CONTRACT_ADDRESS}`);

    if (!process.env.PRIVATE_KEY) {
        console.error("Error: PRIVATE_KEY not set in .env");
        process.exit(1);
    }

    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    console.log(`Signer Address: ${wallet.address}`);

    const abiPath = path.join(__dirname, "src", "abi", "SupplyChainTracker.json");
    if (!fs.existsSync(abiPath)) {
        console.error(`Error: ABI not found at ${abiPath}`);
        process.exit(1);
    }
    const abi = JSON.parse(fs.readFileSync(abiPath, "utf8"));

    const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);

    try {
        console.log("Fetching role...");
        const role = await contract.roles(wallet.address);
        const roleNames = ["NONE", "MANUFACTURER", "DISTRIBUTOR", "RETAILER"];
        console.log(`Raw Role Value: ${role}`);
        console.log(`Role Name: ${roleNames[Number(role)]}`);

        if (Number(role) === 1) {
            console.log("SUCCESS: Signer has MANUFACTURER role.");
        } else {
            console.error("FAILURE: Signer does NOT have MANUFACTURER role.");
        }
    } catch (error) {
        console.error("Error fetching role from contract:", error.message);
        if (error.code === "BAD_DATA") {
            console.error("Hint: Check if the contract address is correct for this network.");
        }
    }
}

main().catch(console.error);
