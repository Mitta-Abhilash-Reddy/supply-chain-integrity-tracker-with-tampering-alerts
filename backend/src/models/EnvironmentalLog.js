import mongoose from "mongoose";

const EnvironmentalLogSchema = new mongoose.Schema(
  {
    batchId: { type: String, required: true, index: true },
    temperature: { type: Number, required: true },
    humidity: { type: Number, required: true },
    timestamp: { type: Number, required: true, index: true },
    txHash: { type: String, required: true, index: true }
  },
  { timestamps: true }
);

EnvironmentalLogSchema.index({ batchId: 1, timestamp: 1 });

export const EnvironmentalLog = mongoose.model("EnvironmentalLog", EnvironmentalLogSchema);

