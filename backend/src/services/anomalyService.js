import { Anomaly } from "../models/Anomaly.js";
import { Batch } from "../models/Batch.js";
import { Transfer } from "../models/Transfer.js";
import { EnvironmentalLog } from "../models/EnvironmentalLog.js";
import { getContract } from "../config/ethers.js";

// Simple thresholds for MVP; could be product-specific later.
const TEMP_MIN = 2; // e.g. cold-chain lower bound
const TEMP_MAX = 8;

export async function handleTransferAnomalies(event) {
  const { batchId, from, to, timestamp, handlerRole } = event;

  const prev = await Transfer.findOne({ batchId }).sort({ timestamp: -1 }).lean();

  if (prev && Number(timestamp) < Number(prev.timestamp)) {
    await recordAnomaly(batchId, "MEDIUM", "TIMESTAMP_REWIND", "Transfer timestamp decreased");
  }

  const allTransfers = await Transfer.find({ batchId }).sort({ timestamp: 1 }).lean();
  const rolesSeq = allTransfers.map((t) => t.handlerRole).concat(handlerRole);

  // naive route rule: manufactured once, then distributor, then retailer at end
  if (rolesSeq.includes("MANUFACTURER") && rolesSeq.includes("RETAILER") && !rolesSeq.includes("DISTRIBUTOR")) {
    await recordAnomaly(batchId, "HIGH", "ROUTE_JUMP", "Manufacturer to retailer without distributor");
  }

  // conflicting roles (same wallet across roles)
  const distinctRolesByWallet = new Map();
  [...allTransfers, { from, to, handlerRole }].forEach((t) => {
    const keyFrom = t.from.toLowerCase();
    const keyTo = t.to.toLowerCase();
    const setFrom = distinctRolesByWallet.get(keyFrom) ?? new Set();
    const setTo = distinctRolesByWallet.get(keyTo) ?? new Set();
    setFrom.add(t.handlerRole);
    setTo.add(t.handlerRole);
    distinctRolesByWallet.set(keyFrom, setFrom);
    distinctRolesByWallet.set(keyTo, setTo);
  });

  for (const [, roles] of distinctRolesByWallet.entries()) {
    if (roles.size > 1) {
      await recordAnomaly(
        batchId,
        "MEDIUM",
        "CONFLICTING_ROLE_WALLET",
        "Same wallet used for multiple supply-chain roles"
      );
      break;
    }
  }
}

export async function handleEnvAnomalies(event) {
  const { batchId, temperature } = event;
  if (temperature < TEMP_MIN || temperature > TEMP_MAX) {
    await recordAnomaly(
      batchId,
      "MEDIUM",
      "ENV_THRESHOLD_BREACH",
      `Temperature out of range [${TEMP_MIN}, ${TEMP_MAX}]`
    );
  }
}

async function recordAnomaly(batchId, severity, code, description) {
  await Anomaly.create({
    batchId,
    severity,
    code,
    description,
    source: "ENGINE"
  });

  await Batch.updateOne({ batchId }, { anomalyStatus: "SUSPICIOUS" }).exec();

  // Soft-flag on chain as well
  try {
    const contract = getContract();
    const tx = await contract.flagAnomaly(batchId, severity === "LOW" ? 0 : severity === "MEDIUM" ? 1 : 2, code, description);
    await tx.wait();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to flag anomaly on-chain", err);
  }
}

