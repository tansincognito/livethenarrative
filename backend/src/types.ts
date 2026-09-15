import { z } from "zod";

export const BriefSchema = z.object({
  productDescription: z.string().min(1, "productDescription required"),
  targetAudience: z.string().min(1, "targetAudience required"),
  founderStory: z.string().optional().default(""),
  productCapabilities: z.string().optional().default(""),
  proofPoints: z.string().optional().default(""),
  existingMaterial: z.string().optional().default(""),
});

export type Brief = z.infer<typeof BriefSchema>;

const ComplexitySchema = z.enum(["Low", "Medium", "High"]);

const EvaluationSchema = z.object({
  productTransmission: z.object({
    whatItDoes: z.string(),
    whoItsFor: z.string(),
    whyItMatters: z.string(),
    whatMakesItDifferent: z.string(),
  }),
  narrativeQuality: z.object({
    tensionOrQuestion: z.string(),
    hookToPayoff: z.string(),
    noUnnecessaryInfo: z.string(),
    memorableEnding: z.string(),
  }),
  creativeDistinctiveness: z.object({
    feelsDifferentFromGenericAds: z.string(),
    nonObviousMechanism: z.string(),
    memorableConcept: z.string(),
  }),
  commerciality: ComplexitySchema,
  narrativeEfficiency: z.string(),
  productionComplexity: ComplexitySchema,
});

const NarrativesSchema = z.object({
  interrupt30s: z.string(),
  curiosity60s: z.string(),
  conviction90s: z.string(),
});

export const DirectionSchema = z.object({
  direction: z.enum(["product-led", "story-led", "culture-led"]),
  differentiationPrinciple: z.string(),
  oneLiner: z.string(),
  coreConcept: z.string(),
  hook: z.string(),
  narratives: NarrativesSchema,
  productionApproach: z.string(),
  whyThisWorks: z.string(),
  evaluation: EvaluationSchema,
});

export type Direction = z.infer<typeof DirectionSchema>;

export const GenerateResponseSchema = z.object({
  directions: z.array(DirectionSchema).length(3),
});

export type GenerateResponse = z.infer<typeof GenerateResponseSchema>;
