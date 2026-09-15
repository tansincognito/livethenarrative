export interface Brief {
  productDescription: string;
  targetAudience: string;
  founderStory: string;
  productCapabilities: string;
  proofPoints: string;
  existingMaterial: string;
}

export type DirectionType = "product-led" | "story-led" | "culture-led";
export type Complexity = "Low" | "Medium" | "High";

export interface Direction {
  direction: DirectionType;
  differentiationPrinciple: string;
  oneLiner: string;
  coreConcept: string;
  hook: string;
  narratives: {
    interrupt30s: string;
    curiosity60s: string;
    conviction90s: string;
  };
  productionApproach: string;
  whyThisWorks: string;
  evaluation: {
    productTransmission: {
      whatItDoes: string;
      whoItsFor: string;
      whyItMatters: string;
      whatMakesItDifferent: string;
    };
    narrativeQuality: {
      tensionOrQuestion: string;
      hookToPayoff: string;
      noUnnecessaryInfo: string;
      memorableEnding: string;
    };
    creativeDistinctiveness: {
      feelsDifferentFromGenericAds: string;
      nonObviousMechanism: string;
      memorableConcept: string;
    };
    commerciality: Complexity;
    narrativeEfficiency: string;
    productionComplexity: Complexity;
  };
}

export interface GenerateResponse {
  directions: Direction[];
}
