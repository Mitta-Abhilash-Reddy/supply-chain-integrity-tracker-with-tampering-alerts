import mongoose from "mongoose";

const AnomalySchema = new mongoose.Schema(
  {
    batchId: { type: String, required: true, index: true },
    severity: { type: String, required: true, enum: ["LOW", "MEDIUM", "HIGH"], index: true },
    code: { type: String, required: true, index: true },
    description: { type: String, required: true },
    source: { type: String, required: true, enum: ["ENGINE", "CHAIN"] },
    txHash: { type: String }
  },
  { timestamps: true }
);

AnomalySchema.index({ batchId: 1, createdAt: -1 });

export const Anomaly = mongoose.model("Anomaly", AnomalySchema);

