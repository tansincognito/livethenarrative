import { GoogleGenAI, Type, FunctionCallingConfigMode, FunctionDeclaration } from "@google/genai";
import { Brief, Direction, DirectionSchema, GenerateResponse, GenerateResponseSchema } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

type DirectionType = "product-led" | "story-led" | "culture-led";

const DIRECTION_TYPES: DirectionType[] = ["product-led", "story-led", "culture-led"];

const DIRECTION_GUIDANCE: Record<DirectionType, string> = {
  "product-led":
    "PRODUCT-LED: the product capability itself is the hero. Lead with what it does and why that's remarkable. Demo-driven, capability-forward.",
  "story-led":
    "STORY-LED: the founder/problem/human story is the entry point. Product understanding arrives through narrative, not spec-listing.",
  "culture-led":
    "CULTURE-LED: meme, parody, challenge, spectacle, or unexpected cultural reference is the entry point. Product understanding is earned through the cultural hook, not stated upfront.",
};

const DIRECTION_FUNCTION_DECLARATION: FunctionDeclaration = {
  name: "emit_creative_direction",
  description: "Emit one creative direction for a Social Capital campaign brief.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      direction: { type: Type.STRING, enum: DIRECTION_TYPES },
      oneLiner: { type: Type.STRING, description: "Slogan / one-liner for this direction." },
      coreConcept: { type: Type.STRING, description: "The core creative concept in 2-4 sentences." },
      hook: { type: Type.STRING, description: "The specific hook used to grab attention." },
      narratives: {
        type: Type.OBJECT,
        properties: {
          interrupt30s: {
            type: Type.STRING,
            description:
              "Full 30-second narrative script/beat sheet. Job: INTERRUPT — stop the scroll. Do not just shorten the 90s version.",
          },
          curiosity60s: {
            type: Type.STRING,
            description:
              "Full 60-second narrative script/beat sheet. Job: CREATE CURIOSITY — make the viewer want to know more.",
          },
          conviction90s: {
            type: Type.STRING,
            description:
              "Full 90+ second narrative script/beat sheet. Job: BUILD CONVICTION — full proof, story, and product understanding.",
          },
        },
        required: ["interrupt30s", "curiosity60s", "conviction90s"],
      },
      productionApproach: {
        type: Type.STRING,
        description: "Recommended production approach (format, talent, style, budget shape).",
      },
      whyThisWorks: { type: Type.STRING, description: "Why this concept works for this brief." },
      evaluation: {
        type: Type.OBJECT,
        properties: {
          productTransmission: {
            type: Type.OBJECT,
            properties: {
              whatItDoes: { type: Type.STRING },
              whoItsFor: { type: Type.STRING },
              whyItMatters: { type: Type.STRING },
              whatMakesItDifferent: { type: Type.STRING },
            },
            required: ["whatItDoes", "whoItsFor", "whyItMatters", "whatMakesItDifferent"],
          },
          narrativeQuality: {
            type: Type.OBJECT,
            properties: {
              tensionOrQuestion: { type: Type.STRING },
              hookToPayoff: { type: Type.STRING },
              noUnnecessaryInfo: { type: Type.STRING },
              memorableEnding: { type: Type.STRING },
            },
            required: ["tensionOrQuestion", "hookToPayoff", "noUnnecessaryInfo", "memorableEnding"],
          },
          creativeDistinctiveness: {
            type: Type.OBJECT,
            properties: {
              feelsDifferentFromGenericAds: { type: Type.STRING },
              nonObviousMechanism: { type: Type.STRING },
              memorableConcept: { type: Type.STRING },
            },
            required: ["feelsDifferentFromGenericAds", "nonObviousMechanism", "memorableConcept"],
          },
          commerciality: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          narrativeEfficiency: {
            type: Type.STRING,
            description: "Assessment of how much product understanding/proof/story lands per second.",
          },
          productionComplexity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
        },
        required: [
          "productTransmission",
          "narrativeQuality",
          "creativeDistinctiveness",
          "commerciality",
          "narrativeEfficiency",
          "productionComplexity",
        ],
      },
    },
    required: [
      "direction",
      "oneLiner",
      "coreConcept",
      "hook",
      "narratives",
      "productionApproach",
      "whyThisWorks",
      "evaluation",
    ],
  },
};

function buildPrompt(brief: Brief, type: DirectionType): string {
  return `You are a senior creative director at Social Capital, expert at narrative compression for campaign videos.

Generate ONE creative direction for the campaign brief below: ${DIRECTION_GUIDANCE[type]}

CORE PRINCIPLE: Do not simply shorten the 90-second script for the 30s and 60s versions. Each duration has a different job:
- 30 sec -> INTERRUPT (stop the scroll)
- 60 sec -> CREATE CURIOSITY (make them want more)
- 90+ sec -> BUILD CONVICTION (full proof + story + understanding)

Each duration must be written as its own distinct narrative with a beat structure appropriate to its job, not a truncation of the others.

Also evaluate this direction honestly against:
- Product Transmission (what/who/why/differentiation understood by viewer)
- Narrative Quality (tension, hook->payoff, no filler, memorable ending)
- Creative Distinctiveness (feels different from generic startup ads, non-obvious mechanism, memorable)
- Commerciality (Low/Medium/High — how much it feels like an ad)
- Narrative Efficiency (product understanding + proof + story communicated per second — describe qualitatively)
- Production Complexity (Low/Medium/High)

Do NOT invent an artificial numeric "attention score."

CAMPAIGN BRIEF
Product/company description: ${brief.productDescription}
Target audience: ${brief.targetAudience}
Founder/company story: ${brief.founderStory || "(not provided)"}
Product capabilities/demo: ${brief.productCapabilities || "(not provided)"}
Proof points (metrics, customers, funding, notable users): ${brief.proofPoints || "(not provided)"}
Existing campaign material: ${brief.existingMaterial || "(not provided)"}

Call the emit_creative_direction function with direction="${type}", grounded specifically in this brief.`;
}

const MAX_ATTEMPTS = 3;

async function callGemini(brief: Brief, type: DirectionType) {
  return ai.models.generateContent({
    model: MODEL,
    contents: buildPrompt(brief, type),
    config: {
      maxOutputTokens: 3000,
      tools: [{ functionDeclarations: [DIRECTION_FUNCTION_DECLARATION] }],
      toolConfig: {
        functionCallingConfig: {
          mode: FunctionCallingConfigMode.ANY,
          allowedFunctionNames: ["emit_creative_direction"],
        },
      },
    },
  });
}

function isRetryable(err: unknown): boolean {
  const message = (err as Error)?.message || "";
  return message.includes('"code":503') || message.includes('"code":429');
}

async function generateSingleDirection(brief: Brief, type: DirectionType): Promise<Direction> {
  let lastErr: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await callGemini(brief, type);
      const call = response.functionCalls?.[0];
      if (!call?.args) {
        throw new Error(`Gemini did not return a function call for direction "${type}"`);
      }
      return DirectionSchema.parse({
        ...call.args,
        differentiationPrinciple: DIRECTION_GUIDANCE[type],
      });
    } catch (err) {
      lastErr = err;
      if (attempt < MAX_ATTEMPTS && isRetryable(err)) {
        await new Promise((r) => setTimeout(r, attempt * 1500));
        continue;
      }
      throw err;
    }
  }

  throw lastErr;
}

export async function generateDirections(brief: Brief): Promise<GenerateResponse> {
  const results = await Promise.allSettled(
    DIRECTION_TYPES.map((type) => generateSingleDirection(brief, type))
  );

  const failures = results
    .map((r, i) => ({ r, type: DIRECTION_TYPES[i] }))
    .filter((x): x is { r: PromiseRejectedResult; type: DirectionType } => x.r.status === "rejected");

  if (failures.length > 0) {
    const detail = failures.map((f) => `${f.type}: ${(f.r.reason as Error).message}`).join("; ");
    throw new Error(`Direction generation failed for ${failures.length}/3 direction(s) — ${detail}`);
  }

  const directions = (results as PromiseFulfilledResult<Direction>[]).map((r) => r.value);
  return GenerateResponseSchema.parse({ directions });
}
