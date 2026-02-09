import mongoose from "mongoose";

const TransferSchema = new mongoose.Schema(
  {
    batchId: { type: String, required: true, index: true },
    from: { type: String, required: true, index: true },
    to: { type: String, required: true, index: true },
    timestamp: { type: Number, required: true, index: true },
    location: { type: String, required: true },
    handlerRole: { type: String, required: true, enum: ["MANUFACTURER", "DISTRIBUTOR", "RETAILER"] },
    txHash: { type: String, required: true, index: true }
  },
  { timestamps: true }
);

TransferSchema.index({ batchId: 1, timestamp: 1 });

export const Transfer = mongoose.model("Transfer", TransferSchema);

