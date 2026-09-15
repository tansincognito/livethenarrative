import { Brief, GenerateResponse } from "../types";
import * as anthropic from "./anthropic";
import * as gemini from "./gemini";

const PROVIDER = process.env.LLM_PROVIDER || "gemini";

export async function generateDirections(brief: Brief): Promise<GenerateResponse> {
  if (PROVIDER === "anthropic") {
    return anthropic.generateDirections(brief);
  }
  if (PROVIDER === "gemini") {
    return gemini.generateDirections(brief);
  }
  throw new Error(`Unknown LLM_PROVIDER "${PROVIDER}" — expected "gemini" or "anthropic"`);
}
