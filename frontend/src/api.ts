import type { Brief, GenerateResponse } from "./types";

// Local dev: empty, so requests hit the Vite proxy at /api (see vite.config.ts).
// Prod: set to the deployed backend's origin (e.g. https://livethenarrative-backend.vercel.app).
const API_BASE = import.meta.env.VITE_API_BASE || "";

export async function generateDirections(brief: Brief): Promise<GenerateResponse> {
  const res = await fetch(`${API_BASE}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(brief),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || body.error || `Request failed with ${res.status}`);
  }

  return res.json();
}
