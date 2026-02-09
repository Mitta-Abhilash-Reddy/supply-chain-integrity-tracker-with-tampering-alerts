import mongoose from "mongoose";

const BatchSchema = new mongoose.Schema(
  {
    batchId: { type: String, required: true, unique: true, index: true },
    productName: { type: String, required: true },
    manufacturer: { type: String, required: true },
    manufactureTimestamp: { type: Number, required: true },
    originLocation: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    currentOwner: { type: String, required: true, index: true },
    anomalyStatus: { type: String, enum: ["NONE", "SUSPICIOUS"], default: "NONE" }
  },
  { timestamps: true }
);

export const Batch = mongoose.model("Batch", BatchSchema);

