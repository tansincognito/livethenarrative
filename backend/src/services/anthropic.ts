import Anthropic from "@anthropic-ai/sdk";
import { Brief, Direction, DirectionSchema, GenerateResponse, GenerateResponseSchema } from "../types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  timeout: 45_000,
  maxRetries: 2,
});

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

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

// Single-direction schema — one Claude call produces exactly one direction.
// Keeping calls narrow (vs. one call asking for all 3) lets them run concurrently,
// so wall-clock time is bounded by the slowest single direction, not the sum of all three.
const DIRECTION_TOOL_SCHEMA = {
  name: "emit_creative_direction",
  description: "Emit one creative direction for a Social Capital campaign brief.",
  input_schema: {
    type: "object" as const,
    properties: {
      direction: {
        type: "string",
        enum: DIRECTION_TYPES,
      },
      oneLiner: { type: "string", description: "Slogan / one-liner for this direction." },
      coreConcept: { type: "string", description: "The core creative concept in 2-4 sentences." },
      hook: { type: "string", description: "The specific hook used to grab attention." },
      narratives: {
        type: "object",
        properties: {
          interrupt30s: {
            type: "string",
            description:
              "Full 30-second narrative script/beat sheet. Job: INTERRUPT — stop the scroll. Do not just shorten the 90s version.",
          },
          curiosity60s: {
            type: "string",
            description:
              "Full 60-second narrative script/beat sheet. Job: CREATE CURIOSITY — make the viewer want to know more.",
          },
          conviction90s: {
            type: "string",
            description:
              "Full 90+ second narrative script/beat sheet. Job: BUILD CONVICTION — full proof, story, and product understanding.",
          },
        },
        required: ["interrupt30s", "curiosity60s", "conviction90s"],
      },
      productionApproach: {
        type: "string",
        description: "Recommended production approach (format, talent, style, budget shape).",
      },
      whyThisWorks: { type: "string", description: "Why this concept works for this brief." },
      evaluation: {
        type: "object",
        properties: {
          productTransmission: {
            type: "object",
            properties: {
              whatItDoes: { type: "string" },
              whoItsFor: { type: "string" },
              whyItMatters: { type: "string" },
              whatMakesItDifferent: { type: "string" },
            },
            required: ["whatItDoes", "whoItsFor", "whyItMatters", "whatMakesItDifferent"],
          },
          narrativeQuality: {
            type: "object",
            properties: {
              tensionOrQuestion: { type: "string" },
              hookToPayoff: { type: "string" },
              noUnnecessaryInfo: { type: "string" },
              memorableEnding: { type: "string" },
            },
            required: ["tensionOrQuestion", "hookToPayoff", "noUnnecessaryInfo", "memorableEnding"],
          },
          creativeDistinctiveness: {
            type: "object",
            properties: {
              feelsDifferentFromGenericAds: { type: "string" },
              nonObviousMechanism: { type: "string" },
              memorableConcept: { type: "string" },
            },
            required: ["feelsDifferentFromGenericAds", "nonObviousMechanism", "memorableConcept"],
          },
          commerciality: { type: "string", enum: ["Low", "Medium", "High"] },
          narrativeEfficiency: {
            type: "string",
            description: "Assessment of how much product understanding/proof/story lands per second.",
          },
          productionComplexity: { type: "string", enum: ["Low", "Medium", "High"] },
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

Call the emit_creative_direction tool with direction="${type}", grounded specifically in this brief.`;
}

async function generateSingleDirection(brief: Brief, type: DirectionType): Promise<Direction> {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 2500,
    tools: [DIRECTION_TOOL_SCHEMA],
    tool_choice: { type: "tool", name: "emit_creative_direction" },
    messages: [{ role: "user", content: buildPrompt(brief, type) }],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error(`Claude did not return a tool_use block for direction "${type}"`);
  }

  return DirectionSchema.parse({
    ...(toolUse.input as object),
    differentiationPrinciple: DIRECTION_GUIDANCE[type],
  });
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
