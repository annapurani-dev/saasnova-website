import { Check } from "lucide-react";
import Studio3DVisual from "@/components/Studio3DVisual";

export type SCurveAccent = "pink" | "blue" | "emerald";

export interface SCurveNodeVisual {
  src: string;
  alt: string;
}

export interface SCurveSolutionData {
  row1Eyebrow?: string;
  row2Eyebrow?: string;
  idealStageFit: {
    bullets: string[];
  };
  executionScope: {
    headline: string;
    bullets: string[];
  };
  outputsDeliverables: {
    bullets: string[];
  };
  impactOutcomes: {
    metrics: { metric: string; label: string }[];
  };
}

interface AccentTheme {
  stroke: string;
  mobLine: string;
  text: string;
  cardBorder: string;
  cardShadow: string;
  tailBorder: string;
  checkBg: string;
  metricBox: string;
}

const ACCENT_THEMES: Record<SCurveAccent, AccentTheme> = {
  pink: {
    stroke: "#FA0F9C",
    mobLine: "bg-[#FA0F9C]/45",
    text: "text-[#FA0F9C]",
    cardBorder: "border-pink-100",
    cardShadow:
      "shadow-[0_8px_28px_-6px_rgba(250,15,156,0.08),0_2px_8px_rgba(15,23,42,0.03)]",
    tailBorder: "border-pink-100",
    checkBg: "bg-pink-50 border-pink-200",
    metricBox: "bg-pink-50/60 border-pink-100",
  },
  blue: {
    stroke: "#008BF8",
    mobLine: "bg-[#008BF8]/45",
    text: "text-[#008BF8]",
    cardBorder: "border-sky-100",
    cardShadow:
      "shadow-[0_8px_28px_-6px_rgba(0,139,248,0.08),0_2px_8px_rgba(15,23,42,0.03)]",
    tailBorder: "border-sky-100",
    checkBg: "bg-sky-50 border-sky-200",
    metricBox: "bg-sky-50/60 border-sky-100",
  },
  emerald: {
    stroke: "#10B981",
    mobLine: "bg-[#10B981]/45",
    text: "text-[#10B981]",
    cardBorder: "border-emerald-100",
    cardShadow:
      "shadow-[0_8px_28px_-6px_rgba(16,185,129,0.08),0_2px_8px_rgba(15,23,42,0.03)]",
    tailBorder: "border-emerald-100",
    checkBg: "bg-emerald-50 border-emerald-200",
    metricBox: "bg-emerald-50/60 border-emerald-100",
  },
};

export interface SolutionSCurveFlowProps {
  accent: SCurveAccent;
  row1Eyebrow: string;
  row2Eyebrow: string;
  visuals: readonly [SCurveNodeVisual, SCurveNodeVisual, SCurveNodeVisual];
  data: SCurveSolutionData;
}

/** Three-stage S-curve execution canvas paired with box-free Studio-3D nodes. */
export default function SolutionSCurveFlow({
  accent,
  row1Eyebrow,
  row2Eyebrow,
  visuals,
  data,
}: SolutionSCurveFlowProps) {
  const theme = ACCENT_THEMES[accent];

  return (
    <div className="relative z-10 py-1">
      {/* Desktop S-Curve Connector */}
      <div
        className="hidden sm:block absolute inset-0 pointer-events-none z-0"
        aria-hidden="true"
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 800 520"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M 690 92 C 690 198, 110 142, 110 255"
            stroke={theme.stroke}
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="opacity-65"
          />
          <path
            d="M 110 290 C 110 400, 690 345, 690 450"
            stroke={theme.stroke}
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="opacity-65"
          />
        </svg>
      </div>

      {/* Mobile Vertical Connector */}
      <div
        className={`sm:hidden absolute left-3.5 top-8 bottom-8 w-[2px] ${theme.mobLine} pointer-events-none z-0`}
        aria-hidden="true"
      />

      <div className="space-y-6 sm:space-y-8 relative z-10">
        {/* ROW 1: Card Left, Studio-3D Right */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-center pl-8 sm:pl-0">
          <div className="order-2 sm:order-1 sm:col-span-9">
            <div
              className={`relative rounded-3xl sm:rounded-tr-xs bg-white border ${theme.cardBorder} ${theme.cardShadow} p-5 sm:p-6 space-y-3`}
            >
              <div
                className={`hidden sm:block absolute -right-2 top-6 w-3.5 h-3.5 bg-white border-t border-r ${theme.tailBorder} rotate-45`}
              />
              <div
                className={`text-xs font-mono font-bold uppercase tracking-wider ${theme.text}`}
              >
                {data.row1Eyebrow || row1Eyebrow}
              </div>
              <ul className="space-y-2 text-sm sm:text-[14.5px] text-slate-800">
                {data.idealStageFit.bullets.map((bullet, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border mt-0.5 ${theme.checkBg}`}
                    >
                      <Check className={`w-3.5 h-3.5 ${theme.text}`} />
                    </span>
                    <span className="font-semibold text-slate-800 leading-snug">
                      {bullet}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="order-1 sm:order-2 sm:col-span-3 flex justify-start sm:justify-center">
            <Studio3DVisual
              src={visuals[0].src}
              alt={visuals[0].alt}
              sizes="(max-width: 640px) 112px, 176px"
              className="w-28 h-24 sm:w-40 sm:h-36 lg:w-44 lg:h-[152px]"
            />
          </div>
        </div>

        {/* ROW 2: Studio-3D Left, Card Right */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-center pl-8 sm:pl-0">
          <div className="order-1 sm:col-span-3 flex justify-start sm:justify-center">
            <Studio3DVisual
              src={visuals[1].src}
              alt={visuals[1].alt}
              sizes="(max-width: 640px) 112px, 176px"
              className="w-28 h-24 sm:w-40 sm:h-36 lg:w-44 lg:h-[152px]"
            />
          </div>

          <div className="order-2 sm:col-span-9">
            <div
              className={`relative rounded-3xl sm:rounded-tl-xs bg-white border ${theme.cardBorder} ${theme.cardShadow} p-5 sm:p-6 space-y-3`}
            >
              <div
                className={`hidden sm:block absolute -left-2 top-6 w-3.5 h-3.5 bg-white border-b border-l ${theme.tailBorder} rotate-45`}
              />
              <div
                className={`text-xs font-mono font-bold uppercase tracking-wider ${theme.text}`}
              >
                {data.row2Eyebrow || row2Eyebrow}
              </div>
              <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                {data.executionScope.headline}
              </h4>
              <ul className="space-y-1.5 text-sm sm:text-[14px] text-slate-700">
                {data.executionScope.bullets.map((bullet, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border mt-0.5 ${theme.checkBg}`}
                    >
                      <Check className={`w-3.5 h-3.5 ${theme.text}`} />
                    </span>
                    <span className="leading-snug">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ROW 3: Card Left, Studio-3D Right */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-center pl-8 sm:pl-0">
          <div className="order-2 sm:order-1 sm:col-span-9">
            <div
              className={`relative rounded-3xl sm:rounded-tr-xs bg-white border ${theme.cardBorder} ${theme.cardShadow} p-5 sm:p-6 space-y-3.5`}
            >
              <div
                className={`hidden sm:block absolute -right-2 top-6 w-3.5 h-3.5 bg-white border-t border-r ${theme.tailBorder} rotate-45`}
              />
              <div
                className={`text-xs font-mono font-bold uppercase tracking-wider ${theme.text}`}
              >
                Outputs &amp; Impact
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-0.5">
                {data.impactOutcomes.metrics.map((metric, i) => (
                  <div
                    key={i}
                    className={`p-2.5 sm:p-3 rounded-2xl border text-center ${theme.metricBox}`}
                  >
                    <div
                      className={`text-base sm:text-lg lg:text-xl font-black leading-tight ${theme.text}`}
                    >
                      {metric.metric}
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-slate-700 leading-tight mt-1">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>

              {data.outputsDeliverables.bullets.length <= 1 ? (
                <p className="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed font-normal pt-1">
                  <strong className="text-slate-900 font-semibold">Outputs:</strong>{" "}
                  {data.outputsDeliverables.bullets[0] || ""}
                </p>
              ) : (
                <div className="pt-1 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-900">Outputs:</div>
                  <ul className="space-y-1 text-xs sm:text-[13px] text-slate-700">
                    {data.outputsDeliverables.bullets.map((out, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${theme.mobLine}`}
                        />
                        <span className="leading-snug">{out}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="order-1 sm:order-2 sm:col-span-3 flex justify-start sm:justify-center">
            <Studio3DVisual
              src={visuals[2].src}
              alt={visuals[2].alt}
              sizes="(max-width: 640px) 112px, 176px"
              className="w-28 h-24 sm:w-40 sm:h-36 lg:w-44 lg:h-[152px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
