import { useState } from "react";
import type { Direction, DirectionType, Complexity } from "../types";

const DIRECTION_META: Record<
  DirectionType,
  { label: string; tone: string; cardBg: string; accentColor: string; dotColor: string }
> = {
  "product-led": {
    label: "A",
    tone: "Product-Led",
    cardBg: "#f3f0ff",
    accentColor: "#6d28d9",
    dotColor: "#7c3aed",
  },
  "story-led": {
    label: "B",
    tone: "Story-Led",
    cardBg: "#fafafa",
    accentColor: "#1a1a1a",
    dotColor: "#3d3d3d",
  },
  "culture-led": {
    label: "C",
    tone: "Culture-Led",
    cardBg: "#f5f5f5",
    accentColor: "#404040",
    dotColor: "#525252",
  },
};

function ComplexityBadge({ label, value }: { label: string; value: Complexity }) {
  const color = value === "Low" ? "#166534" : value === "Medium" ? "#92400e" : "#991b1b";
  const bg = value === "Low" ? "#f0fdf4" : value === "Medium" ? "#fffbeb" : "#fef2f2";
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[10px] font-sans text-gray-500">{label}</span>
      <span
        className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full"
        style={{ color, background: bg }}
      >
        {value}
      </span>
    </div>
  );
}

function NarrativeTab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="text-[10px] font-mono px-2.5 py-1 rounded-full transition-all duration-150"
      style={{
        background: active ? "#0a0a0a" : "transparent",
        color: active ? "#ffffff" : "#9ca3af",
        border: active ? "1px solid #0a0a0a" : "1px solid #e4e4e7",
      }}
    >
      {label}s
    </button>
  );
}

export function DirectionCard({ direction: d }: { direction: Direction }) {
  const [tab, setTab] = useState<"30" | "60" | "90">("30");
  const meta = DIRECTION_META[d.direction];

  const narrative =
    tab === "30" ? d.narratives.interrupt30s : tab === "60" ? d.narratives.curiosity60s : d.narratives.conviction90s;
  const narrativeJob = tab === "30" ? "Interrupt" : tab === "60" ? "Create Curiosity" : "Build Conviction";

  return (
    <div
      className="flex flex-col rounded-3xl p-6 gap-5 min-w-0 h-full"
      style={{ background: meta.cardBg, border: "1px solid rgba(0,0,0,0.06)" }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: meta.dotColor }} />
          <span
            className="text-[10px] font-mono font-medium tracking-widest uppercase"
            style={{ color: meta.accentColor }}
          >
            Dir {meta.label}
          </span>
        </div>
        <span className="text-[10px] font-sans text-gray-400 tracking-wide">{meta.tone}</span>
      </div>

      <p className="text-[10px] text-gray-400 leading-relaxed -mt-2">{d.differentiationPrinciple}</p>

      <div className="flex flex-col gap-1">
        <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">One-liner</span>
        <p className="font-serif leading-snug" style={{ fontSize: "18px", color: "#0a0a0a" }}>
          {d.oneLiner}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">Hook</span>
        <p
          className="text-[12px] leading-relaxed italic font-light"
          style={{ color: "#4b4b4b", borderLeft: `2px solid ${meta.dotColor}`, paddingLeft: "10px" }}
        >
          "{d.hook}"
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">Core Concept</span>
        <p className="text-[12px] text-gray-600 leading-relaxed">{d.coreConcept}</p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">
            Narrative — {narrativeJob}
          </span>
          <div className="flex gap-1">
            {(["30", "60", "90"] as const).map((t) => (
              <NarrativeTab key={t} label={t} active={tab === t} onClick={() => setTab(t)} />
            ))}
          </div>
        </div>
        <p className="text-[12px] text-gray-600 leading-relaxed">{narrative}</p>
      </div>

      <div style={{ borderTop: "1px solid rgba(0,0,0,0.07)" }} />

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">
            Production Approach
          </span>
          <p className="text-[11px] text-gray-500 leading-relaxed">{d.productionApproach}</p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">
            Why This Works
          </span>
          <p className="text-[11px] leading-relaxed font-medium" style={{ color: meta.accentColor }}>
            {d.whyThisWorks}
          </p>
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(0,0,0,0.07)" }} />

      <div className="flex flex-col gap-2">
        <ComplexityBadge label="Commerciality" value={d.evaluation.commerciality} />
        <ComplexityBadge label="Production Complexity" value={d.evaluation.productionComplexity} />
        <div className="flex flex-col gap-1 mt-1">
          <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">
            Narrative Efficiency
          </span>
          <p className="text-[11px] text-gray-500 leading-relaxed">{d.evaluation.narrativeEfficiency}</p>
        </div>
      </div>

      <details className="group">
        <summary className="text-[10px] font-mono text-gray-400 cursor-pointer select-none hover:text-gray-600">
          Full evaluation
        </summary>
        <div className="flex flex-col gap-3 mt-3 text-[11px] text-gray-500 leading-relaxed">
          <div>
            <span className="block text-[9px] font-mono uppercase tracking-widest text-gray-400 mb-1">
              Product Transmission
            </span>
            <p><strong>What:</strong> {d.evaluation.productTransmission.whatItDoes}</p>
            <p><strong>Who:</strong> {d.evaluation.productTransmission.whoItsFor}</p>
            <p><strong>Why it matters:</strong> {d.evaluation.productTransmission.whyItMatters}</p>
            <p><strong>Difference:</strong> {d.evaluation.productTransmission.whatMakesItDifferent}</p>
          </div>
          <div>
            <span className="block text-[9px] font-mono uppercase tracking-widest text-gray-400 mb-1">
              Narrative Quality
            </span>
            <p><strong>Tension:</strong> {d.evaluation.narrativeQuality.tensionOrQuestion}</p>
            <p><strong>Hook → payoff:</strong> {d.evaluation.narrativeQuality.hookToPayoff}</p>
            <p><strong>No filler:</strong> {d.evaluation.narrativeQuality.noUnnecessaryInfo}</p>
            <p><strong>Ending:</strong> {d.evaluation.narrativeQuality.memorableEnding}</p>
          </div>
          <div>
            <span className="block text-[9px] font-mono uppercase tracking-widest text-gray-400 mb-1">
              Creative Distinctiveness
            </span>
            <p>{d.evaluation.creativeDistinctiveness.feelsDifferentFromGenericAds}</p>
            <p>{d.evaluation.creativeDistinctiveness.nonObviousMechanism}</p>
            <p>{d.evaluation.creativeDistinctiveness.memorableConcept}</p>
          </div>
        </div>
      </details>
    </div>
  );
}
