import express from "express";
import { z } from "zod";

import { authRequired } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import { getContract } from "../config/ethers.js";
import { Batch } from "../models/Batch.js";

export const supplyRouter = express.Router();

const createBatchSchema = z.object({
  batchId: z.string().min(3),
  productName: z.string().min(2),
  manufacturer: z.string().min(2),
  manufactureTimestamp: z.number().int().positive(),
  originLocation: z.string().min(2)
});

const transferSchema = z.object({
  batchId: z.string().min(3),
  to: z.string().min(4),
  timestamp: z.number().int().positive(),
  location: z.string().min(2),
  handlerRole: z.enum(["MANUFACTURER", "DISTRIBUTOR", "RETAILER"])
});

const envSchema = z.object({
  batchId: z.string().min(3),
  temperature: z.number(),
  humidity: z.number(),
  timestamp: z.number().int().positive()
});

supplyRouter.get("/me/batches", authRequired, async (req, res) => {
  const wallet = req.user.walletAddress;
  const batches = await Batch.find({ currentOwner: wallet }).sort({ createdAt: -1 }).lean();
  return res.json({ batches });
});

// Helper endpoint to check backend signer role (for debugging)
supplyRouter.get("/check-signer-role", authRequired, async (req, res) => {
  try {
    const contract = getContract();
    const signer = contract.runner;
    const signerAddress = await signer.getAddress();
    
    // Try to get role, but handle case where contract might not exist
    let role = null;
    let roleName = "UNKNOWN";
    try {
      role = await contract.roles(signerAddress);
      const roleNames = ["NONE", "MANUFACTURER", "DISTRIBUTOR", "RETAILER"];
      roleName = roleNames[Number(role)] || "UNKNOWN";
    } catch (roleError) {
      // Contract might not exist or role call failed
      console.warn("Could not fetch role:", roleError.message);
    }
    
    return res.json({
      signerAddress,
      role: role !== null ? Number(role) : null,
      roleName,
      contractAddress: contract.target,
      note: role === null ? "Could not fetch role - check contract address and network" : null
    });
  } catch (error) {
    return res.status(500).json({ 
      error: error.message,
      code: error.code,
      reason: error.reason
    });
  }
});

supplyRouter.post(
  "/batch",
  authRequired,
  requireRole("MANUFACTURER"),
  async (req, res) => {
    try {
      const parsed = createBatchSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
      }

      const exists = await Batch.findOne({ batchId: parsed.data.batchId }).lean();
      if (exists) {
        return res.status(409).json({ error: "Duplicate batchId (backend)" });
      }

      const contract = getContract();
      
      // Contract will enforce role via onlyRole modifier
      // If signer doesn't have MANUFACTURER role, contract will revert
      const tx = await contract.createBatch(
        parsed.data.batchId,
        parsed.data.productName,
        parsed.data.manufacturer,
        parsed.data.manufactureTimestamp,
        parsed.data.originLocation
      );
      const receipt = await tx.wait();

      return res.status(201).json({
        txHash: receipt.hash,
        message: "Batch creation submitted"
      });
    } catch (error) {
      console.error("Batch creation error:", error);
      
      // Provide helpful error messages
      let errorMessage = error.message || "Failed to create batch";
      let details = error.reason || error.code || "Unknown error";
      
      if (error.code === "BAD_DATA" || error.message?.includes("could not decode")) {
        errorMessage = "Contract call failed - check contract address and network";
        details = `Contract at ${process.env.CONTRACT_ADDRESS} may not exist or ABI mismatch`;
      } else if (error.code === "CALL_EXCEPTION" || error.reason?.includes("revert")) {
        errorMessage = "Transaction reverted - check signer has MANUFACTURER role";
        details = error.reason || "Contract rejected the transaction";
      } else if (error.code === "INSUFFICIENT_FUNDS") {
        errorMessage = "Insufficient funds for gas";
        details = "Backend signer wallet needs ETH/testnet ETH";
      }
      
      return res.status(500).json({ 
        error: errorMessage,
        details,
        code: error.code
      });
    }
  }
);

supplyRouter.post(
  "/transfer",
  authRequired,
  requireRole("MANUFACTURER", "DISTRIBUTOR", "RETAILER"),
  async (req, res) => {
    const parsed = transferSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    // Minimal RBAC: role must match handlerRole.
    if (req.user.role !== parsed.data.handlerRole) {
      return res.status(403).json({ error: "handlerRole does not match your role" });
    }

    const contract = getContract();
    const tx = await contract.transferOwnership(
      parsed.data.batchId,
      parsed.data.to,
      parsed.data.timestamp,
      parsed.data.location,
      parsed.data.handlerRole === "MANUFACTURER"
        ? 0
        : parsed.data.handlerRole === "DISTRIBUTOR"
          ? 1
          : 2
    );
    const receipt = await tx.wait();

    return res.json({ txHash: receipt.hash, message: "Transfer submitted" });
  }
);

supplyRouter.post(
  "/environment",
  authRequired,
  requireRole("MANUFACTURER", "DISTRIBUTOR", "RETAILER"),
  async (req, res) => {
    const parsed = envSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const contract = getContract();
    const tx = await contract.logEnvironmentalData(
      parsed.data.batchId,
      parsed.data.temperature,
      parsed.data.humidity,
      parsed.data.timestamp
    );
    const receipt = await tx.wait();

    return res.json({ txHash: receipt.hash, message: "Environmental log submitted" });
  }
);

