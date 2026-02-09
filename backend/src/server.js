import cors from "cors";
import dotenv from "dotenv";
import express from "express";

import { connectDb } from "./config/db.js";
import { startEventListener } from "./services/eventListener.js";
import { authRouter } from "./routes/auth.routes.js";
import { supplyRouter } from "./routes/supply.routes.js";
import { consumerRouter } from "./routes/consumer.routes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/supply", supplyRouter);
app.use("/api/consumer", consumerRouter);

const port = Number(process.env.PORT || 5050);

await connectDb();

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`);
});

// Start chain event indexing (safe for MVP demos).
startEventListener();

