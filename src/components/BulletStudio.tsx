import { useState } from "react";
import { Sparkles, Copy, Check, AlertCircle } from "lucide-react";
import type { BulletFocus, BulletRewriteResponse } from "../types/resume";

interface BulletStudioProps {
  bulletText: string;
  onChangeBulletText: (val: string) => void;
  targetRole: string;
  jobDescription: string;
  suggestedBullets: string[];
}

const FOCUS_OPTIONS: Array<{ id: BulletFocus; label: string; description: string }> = [
  {
    id: "impact_metrics",
    label: "Impact & Metrics",
    description: "Highlight measurable outcomes using the XYZ formula",
  },
  {
    id: "leadership_ownership",
    label: "Leadership & Scope",
    description: "Emphasize cross-functional ownership and mentoring",
  },
  {
    id: "technical_depth",
    label: "Technical Depth",
    description: "Spotlight architecture decisions, scale, and reliability",
  },
  {
    id: "concise_ats",
    label: "Concise ATS",
    description: "Tighten phrasing with high-signal role keywords",
  },
];

export function BulletStudio({
  bulletText,
  onChangeBulletText,
  targetRole,
  jobDescription,
  suggestedBullets,
}: BulletStudioProps) {
  const [focus, setFocus] = useState<BulletFocus>("impact_metrics");
  const [roleOverride, setRoleOverride] = useState(targetRole);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BulletRewriteResponse | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleRewrite = async () => {
    if (bulletText.trim().length < 8) {
      setError("Enter a bullet point of at least 8 characters.");
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/rewrite-bullet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bullet: bulletText,
          targetRole: roleOverride || targetRole,
          focus,
          jobDescription,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to rewrite bullet point.");
      }
      setResult(data as BulletRewriteResponse);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to rewrite bullet point."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Bullet Point Rewrite Studio
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Transform passive task descriptions into outcome-driven resume bullets tailored to your target role.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/5 px-4 py-3 text-sm text-[#991B1B]"
        >
          <AlertCircle className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="bullet-studio-role"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Target Role Context
            </label>
            <input
              id="bullet-studio-role"
              type="text"
              value={roleOverride}
              onChange={(e) => setRoleOverride(e.target.value)}
              placeholder="e.g. Senior Product Manager"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              Rewrite Angle
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {FOCUS_OPTIONS.map((opt) => {
                const active = focus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFocus(opt.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium text-left transition-colors whitespace-nowrap truncate ${
                      active
                        ? "border-[#1D4ED8] bg-[#1D4ED8]/8 text-[#1D4ED8]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                    title={opt.description}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="bullet-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Original Resume Bullet
          </label>
          <textarea
            id="bullet-input"
            rows={3}
            value={bulletText}
            onChange={(e) => onChangeBulletText(e.target.value)}
            placeholder="e.g. Worked on the checkout team to improve page speed and fix bugs in the payment flow."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none leading-relaxed"
          />
        </div>

        {suggestedBullets.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-medium text-slate-500">
              Load a bullet flagged in your active scan:
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestedBullets.slice(0, 4).map((b, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onChangeBulletText(b)}
                  className="max-w-xs truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  title={b}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            {FOCUS_OPTIONS.find((f) => f.id === focus)?.description}
          </p>
          <button
            type="button"
            onClick={handleRewrite}
            disabled={isLoading || bulletText.trim().length < 8}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="h-4 w-4" />
            <span>{isLoading ? "Generating..." : "Generate 3 Rewrites"}</span>
          </button>
        </div>
      </section>

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse">
          <div className="h-4 w-64 bg-slate-200 rounded" />
          <div className="h-16 w-full bg-slate-100 rounded-lg" />
          <div className="h-16 w-full bg-slate-100 rounded-lg" />
        </div>
      )}

      {!isLoading && result && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50">
            <p className="text-xs font-medium text-slate-500">Diagnosis</p>
            <p className="mt-1 text-sm text-slate-800 leading-relaxed">
              {result.diagnosis}
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {result.options.map((opt, idx) => (
              <div key={idx} className="p-6 space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-[#1D4ED8]">
                    Option 0{idx + 1} · {opt.angle}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(opt.rewritten, idx)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span className="text-[#16A34A]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-400" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm font-medium text-slate-900 leading-relaxed">
                  {opt.rewritten}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {opt.whyItWorks}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
