import "dotenv/config";
import express from "express";
import cors from "cors";
import { generateRouter } from "./routes/generate";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/generate", generateRouter);

export default app;
