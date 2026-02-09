import express from "express";
import { Batch } from "../models/Batch.js";
import { Transfer } from "../models/Transfer.js";
import { EnvironmentalLog } from "../models/EnvironmentalLog.js";
import { Anomaly } from "../models/Anomaly.js";

export const consumerRouter = express.Router();

consumerRouter.get("/verify/:batchId", async (req, res) => {
  const { batchId } = req.params;

  const batch = await Batch.findOne({ batchId }).lean();
  if (!batch) return res.status(404).json({ error: "Batch not found (indexed)" });

  const transfers = await Transfer.find({ batchId }).sort({ timestamp: 1 }).lean();
  const environmental = await EnvironmentalLog.find({ batchId }).sort({ timestamp: 1 }).lean();
  const anomalies = await Anomaly.find({ batchId }).sort({ createdAt: -1 }).lean();

  const suspicious = anomalies.length > 0 || batch.anomalyStatus === "SUSPICIOUS";

  return res.json({
    batch,
    transfers,
    environmental,
    anomalies,
    integrity: suspicious ? "SUSPICIOUS" : "VALID"
  });
});

