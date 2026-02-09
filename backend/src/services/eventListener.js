import { Batch } from "../models/Batch.js";
import { Transfer } from "../models/Transfer.js";
import { EnvironmentalLog } from "../models/EnvironmentalLog.js";
import { Anomaly } from "../models/Anomaly.js";
import { getContract } from "../config/ethers.js";
import { handleEnvAnomalies, handleTransferAnomalies } from "./anomalyService.js";

let started = false;

export function startEventListener() {
  if (started) return;
  started = true;

  try {
    const contract = getContract();

    contract.on(
      "BatchCreated",
      async (batchId, productName, manufacturerWallet, manufactureTimestamp, originLocation, event) => {
        await Batch.updateOne(
          { batchId },
          {
            batchId,
            productName,
            manufacturer: manufacturerWallet,
            manufactureTimestamp: Number(manufactureTimestamp),
            originLocation,
            isActive: true,
            currentOwner: manufacturerWallet
          },
          { upsert: true }
        ).exec();
      }
    );

    contract.on(
      "OwnershipTransferred",
      async (batchId, from, to, timestamp, location, handlerRoleEnum, event) => {
        const handlerRole =
          handlerRoleEnum === 0 ? "MANUFACTURER" : handlerRoleEnum === 1 ? "DISTRIBUTOR" : "RETAILER";

        await Transfer.create({
          batchId,
          from,
          to,
          timestamp: Number(timestamp),
          location,
          handlerRole,
          txHash: event.log.transactionHash
        });

        await Batch.updateOne(
          { batchId },
          { currentOwner: to },
          { upsert: false }
        ).exec();

        await handleTransferAnomalies({
          batchId,
          from,
          to,
          timestamp: Number(timestamp),
          location,
          handlerRole
        });
      }
    );

    contract.on(
      "EnvironmentalLogged",
      async (batchId, temperature, humidity, timestamp, event) => {
        await EnvironmentalLog.create({
          batchId,
          temperature: Number(temperature),
          humidity: Number(humidity),
          timestamp: Number(timestamp),
          txHash: event.log.transactionHash
        });

        await handleEnvAnomalies({
          batchId,
          temperature: Number(temperature),
          humidity: Number(humidity),
          timestamp: Number(timestamp)
        });
      }
    );

    contract.on("AnomalyFlagged", async (batchId, severityEnum, code, description, ts, event) => {
      const severity = severityEnum === 0 ? "LOW" : severityEnum === 1 ? "MEDIUM" : "HIGH";
      await Anomaly.create({
        batchId,
        severity,
        code,
        description,
        source: "CHAIN",
        txHash: event.log.transactionHash
      });

      await Batch.updateOne({ batchId }, { anomalyStatus: "SUSPICIOUS" }).exec();
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to start event listener", err);
  }
}

