import { Router } from "express";
import { BriefSchema } from "../types";
import { generateDirections } from "../services/llm";

export const generateRouter = Router();

generateRouter.post("/", async (req, res) => {
  const parsed = BriefSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "invalid_brief", details: parsed.error.flatten() });
  }

  try {
    const result = await generateDirections(parsed.data);
    return res.json(result);
  } catch (err) {
    console.error("generateDirections failed:", err);
    return res.status(502).json({ error: "generation_failed", message: (err as Error).message });
  }
});
