const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  const SupplyChainTracker = await hre.ethers.getContractFactory("SupplyChainTracker");
  const contract = await SupplyChainTracker.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("SupplyChainTracker deployed to:", address);
  console.log("\n--- Copy this to backend/.env ---");
  console.log("CONTRACT_ADDRESS=" + address);
  console.log("RPC_URL=http://127.0.0.1:8545");
  console.log("PRIVATE_KEY=<account #0 private key - see HARDHAT_LOCAL_GUIDE.md>");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
