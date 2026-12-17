import { useState } from "react";
import { Mail, Copy, Check, AlertCircle } from "lucide-react";
import type { CoverPitchResponse, CoverPitchTone } from "../types/resume";

interface CoverPitchStudioProps {
  resumeSnapshot: string;
  targetRole: string;
  jobDescription: string;
}

const TONES: Array<{ id: CoverPitchTone; label: string }> = [
  { id: "direct_executive", label: "Direct & Executive" },
  { id: "warm_collaborative", label: "Warm & Collaborative" },
  { id: "technical_specialist", label: "Technical Specialist" },
];

export function CoverPitchStudio({
  resumeSnapshot,
  targetRole,
  jobDescription,
}: CoverPitchStudioProps) {
  const [localResume, setLocalResume] = useState(resumeSnapshot);
  const [role, setRole] = useState(targetRole);
  const [companyName, setCompanyName] = useState("");
  const [tone, setTone] = useState<CoverPitchTone>("direct_executive");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pitch, setPitch] = useState<CoverPitchResponse | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const effectiveResume = localResume.trim() ? localResume : resumeSnapshot;

  const handleGenerate = async () => {
    if (effectiveResume.trim().length < 40) {
      setError(
        "Please paste your resume text (or run a resume scan first) so the cover letter is grounded in your real experience."
      );
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/cover-pitch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: effectiveResume,
          jobDescription,
          targetRole: role || targetRole,
          companyName,
          tone,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate cover pitch.");
      }
      setPitch(data as CoverPitchResponse);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate cover pitch."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Cover Letter & Recruiter Pitch
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Draft a focused, cliché-free cover letter and short recruiter outreach message grounded directly in your resume.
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="pitch-role"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Target Role
            </label>
            <input
              id="pitch-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Staff Frontend Engineer"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="pitch-company"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Company Name (Optional)
            </label>
            <input
              id="pitch-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Linear, Stripe"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="pitch-tone"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Writing Tone
            </label>
            <select
              id="pitch-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as CoverPitchTone)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
            >
              {TONES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="pitch-resume-source"
              className="block text-xs font-medium text-slate-700"
            >
              Resume Context
            </label>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {effectiveResume.trim().length} chars
            </span>
          </div>
          <textarea
            id="pitch-resume-source"
            rows={5}
            value={localResume || resumeSnapshot}
            onChange={(e) => setLocalResume(e.target.value)}
            placeholder="Paste your resume text here, or run an analysis first to populate automatically..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none leading-relaxed"
          />
        </div>

        <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            {jobDescription.trim()
              ? "Tailoring directly to your active job description."
              : "Using target role benchmark."}
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading || effectiveResume.trim().length < 40}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Mail className="h-4 w-4" />
            <span>{isLoading ? "Drafting..." : "Draft Cover Pitch"}</span>
          </button>
        </div>
      </section>

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse">
          <div className="h-4 w-48 bg-slate-200 rounded" />
          <div className="h-32 w-full bg-slate-100 rounded-lg" />
          <div className="h-20 w-full bg-slate-100 rounded-lg" />
        </div>
      )}

      {!isLoading && pitch && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-slate-500">Cover Letter</p>
                <h2 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                  Subject: {pitch.subjectLine}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => copyText(pitch.coverLetter, "letter")}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedKey === "letter" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                    <span className="text-[#16A34A]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                    <span>Copy Letter</span>
                  </>
                )}
              </button>
            </div>
            <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {pitch.coverLetter}
            </div>
          </section>

          <div className="lg:col-span-4 space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Recruiter Outreach Note
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(pitch.recruiterInMail, "inmail")}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {copiedKey === "inmail" ? (
                    <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span>{copiedKey === "inmail" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {pitch.recruiterInMail}
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-900 pb-2.5 border-b border-slate-200">
                Screening Call Talking Points
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 list-disc list-inside leading-relaxed">
                {pitch.keySellingPoints.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
