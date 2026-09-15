import { useState } from "react";
import { FieldBlock } from "./components/FieldBlock";
import { DirectionCard } from "./components/DirectionCard";
import { generateDirections } from "./api";
import type { Brief, Direction } from "./types";

const EMPTY_FORM: Brief = {
  productDescription: "",
  targetAudience: "",
  founderStory: "",
  productCapabilities: "",
  proofPoints: "",
  existingMaterial: "",
};

const FIELD_MAX: Record<keyof Brief, number> = {
  productDescription: 400,
  targetAudience: 250,
  founderStory: 500,
  productCapabilities: 400,
  proofPoints: 250,
  existingMaterial: 350,
};

export default function App() {
  const [form, setForm] = useState<Brief>(EMPTY_FORM);
  const [directions, setDirections] = useState<Direction[] | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setField(key: keyof Brief) {
    return (v: string) => setForm((f) => ({ ...f, [key]: v }));
  }

  async function handleGenerate() {
    setGenerating(true);
    setError(null);
    try {
      const result = await generateDirections(form);
      setDirections(result.directions);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setGenerating(false);
    }
  }

  function handleReset() {
    setDirections(null);
    setError(null);
    setForm(EMPTY_FORM);
  }

  const canGenerate =
    form.productDescription.trim().length > 0 && form.targetAudience.trim().length > 0;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header
        className="px-8 h-12 flex items-center justify-between shrink-0"
        style={{ borderBottom: "1px solid #f0f0f0" }}
      >
        <span className="text-[10px] font-mono text-gray-300">Internal · Alpha</span>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside
          className="w-[320px] shrink-0 flex flex-col overflow-y-auto"
          style={{ borderRight: "1px solid #f0f0f0" }}
        >
          <div className="flex flex-col gap-4 p-6 flex-1">
            <FieldBlock
              label="Product / Company"
              placeholder="What does it do? What category?"
              value={form.productDescription}
              onChange={setField("productDescription")}
              rows={3}
              maxLength={FIELD_MAX.productDescription}
            />
            <FieldBlock
              label="Target Audience"
              placeholder="Primary buyer or user — ICP, title, pain."
              value={form.targetAudience}
              onChange={setField("targetAudience")}
              rows={2}
              maxLength={FIELD_MAX.targetAudience}
            />
            <FieldBlock
              label="Founder Story"
              placeholder="Why was this built? The origin insight."
              value={form.founderStory}
              onChange={setField("founderStory")}
              rows={3}
              optional
              maxLength={FIELD_MAX.founderStory}
            />
            <FieldBlock
              label="Product Demo / Capabilities"
              placeholder="Key features or moments that make the product real."
              value={form.productCapabilities}
              onChange={setField("productCapabilities")}
              rows={3}
              maxLength={FIELD_MAX.productCapabilities}
            />
            <FieldBlock
              label="Proof Points"
              placeholder="Metrics, customers, funding, traction."
              value={form.proofPoints}
              onChange={setField("proofPoints")}
              rows={2}
              optional
              maxLength={FIELD_MAX.proofPoints}
            />
            <FieldBlock
              label="Existing Campaign Material"
              placeholder="Previous taglines, copy, or creative references."
              value={form.existingMaterial}
              onChange={setField("existingMaterial")}
              rows={2}
              optional
              maxLength={FIELD_MAX.existingMaterial}
            />
          </div>

          <div className="p-6 flex flex-col gap-2 shrink-0" style={{ borderTop: "1px solid #f0f0f0" }}>
            <button
              onClick={handleGenerate}
              disabled={!canGenerate || generating}
              className="w-full text-[12px] font-mono font-medium tracking-widest uppercase px-4 py-3 rounded-2xl transition-all duration-200"
              style={{
                background: canGenerate && !generating ? "#6d28d9" : "#f4f4f5",
                color: canGenerate && !generating ? "#ffffff" : "#a1a1aa",
                cursor: canGenerate && !generating ? "pointer" : "not-allowed",
              }}
            >
              {generating ? "Generating..." : "Generate"}
            </button>
            {directions && (
              <button
                onClick={handleReset}
                className="w-full text-[11px] font-mono text-gray-400 hover:text-gray-600 py-1.5 transition-colors"
              >
                Clear & reset
              </button>
            )}
            {error && (
              <p className="text-[11px] font-sans text-red-600 leading-relaxed mt-1">{error}</p>
            )}
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-y-auto">
          <div className="px-10 pt-10 pb-6 flex items-start justify-end">
            <div className="text-right max-w-xl">
              <h1
                className="font-serif leading-none tracking-tight"
                style={{ fontSize: "clamp(42px, 5vw, 68px)", color: "#0a0a0a" }}
              >
                Live Your
                <br />
                <span className="italic">Narrative.</span>
              </h1>
              <p className="mt-3 text-[13px] text-gray-600 font-sans font-medium leading-relaxed max-w-sm ml-auto">
                Three differentiated creative directions — each with its own voice, mechanism, and
                transmission strategy. Ready to brief your team.
              </p>
            </div>
          </div>

          <div className="mx-10" style={{ borderTop: "1px solid #f0f0f0" }} />

          <div className="px-10 pt-5 pb-1">
            <p
              className="font-serif leading-[1.05] tracking-tight"
              style={{ fontSize: "clamp(28px, 3.5vw, 42px)", color: "#4c1d95" }}
            >
              <span
                className="text-gray-300 font-serif"
                style={{ fontSize: "0.55em", letterSpacing: "0.08em", verticalAlign: "middle", marginRight: "0.4em" }}
              >
                PS —
              </span>
              <br />
              <span className="italic">MORE</span> signals,
              <br />
              <span className="italic">Sharper</span> OUTPUTS.
            </p>
          </div>

          <div className="flex-1 px-10 py-8">
            {!directions && !generating && (
              <div className="h-full flex flex-col items-center justify-center gap-5 py-20">
                <div className="grid grid-cols-3 gap-4 w-full max-w-3xl">
                  {["#f3f0ff", "#fafafa", "#f5f5f5"].map((bg, i) => (
                    <div
                      key={i}
                      className="rounded-3xl p-6 flex flex-col gap-3"
                      style={{ background: bg, border: "1px solid rgba(0,0,0,0.05)", minHeight: "200px" }}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-gray-200" />
                        <div className="h-2 w-16 rounded bg-gray-200" />
                      </div>
                      <div className="h-3 w-3/4 rounded bg-gray-200" />
                      <div className="h-2 w-full rounded bg-gray-100" />
                      <div className="h-2 w-5/6 rounded bg-gray-100" />
                      <div className="h-2 w-4/6 rounded bg-gray-100" />
                    </div>
                  ))}
                </div>
                <p className="text-[11px] font-mono text-gray-300 tracking-wide">
                  Fill in the brief to generate directions
                </p>
              </div>
            )}

            {generating && (
              <div className="h-full flex flex-col items-center justify-center gap-4 py-20">
                <div className="flex gap-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-2 h-2 rounded-full bg-violet-400 animate-pulse"
                      style={{ animationDelay: `${i * 180}ms` }}
                    />
                  ))}
                </div>
                <p className="text-[11px] font-mono text-gray-400 tracking-wide">
                  Generating directions — usually 15-30s
                </p>
              </div>
            )}

            {directions && (
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-gray-400">
                      3 Directions Generated
                    </p>
                    <p className="text-[12px] text-gray-400 mt-0.5">
                      Product-Led · Story-Led · Culture-Led
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 items-start">
                  {directions.map((d) => (
                    <DirectionCard key={d.direction} direction={d} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
