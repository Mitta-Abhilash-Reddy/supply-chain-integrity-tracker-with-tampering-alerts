import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: ["MANUFACTURER", "DISTRIBUTOR", "RETAILER"]
    },
    walletAddress: {
      type: String,
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", UserSchema);

