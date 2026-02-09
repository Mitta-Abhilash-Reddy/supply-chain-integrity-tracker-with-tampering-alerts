const fs = require("fs");
const path = require("path");

const artifactPath = path.join(__dirname, "..", "artifacts", "contracts", "SupplyChainTracker.sol", "SupplyChainTracker.json");
const outPath = path.join(__dirname, "..", "backend", "src", "abi", "SupplyChainTracker.json");

if (!fs.existsSync(artifactPath)) {
  console.error("Run 'npm run compile' first so artifacts exist.");
  process.exit(1);
}

const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
fs.writeFileSync(outPath, JSON.stringify(artifact.abi, null, 2));
console.log("ABI copied to backend/src/abi/SupplyChainTracker.json");
