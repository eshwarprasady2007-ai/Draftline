import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  ArrowUpRight,
  SlidersHorizontal,
} from "lucide-react";
import type {
  AtsCheckItem,
  ResumeAnalysisResult,
  SectionFeedback,
} from "../types/resume";

interface AnalysisReportProps {
  analysis: ResumeAnalysisResult;
  targetRole: string;
  fileName: string;
  onEditInputs: () => void;
  onSendBulletToStudio: (bullet: string) => void;
  onOpenCoverPitch: () => void;
}

type ReportSubTab = "overview" | "keywords" | "bullets" | "interview";

function getScoreTone(score: number): {
  text: string;
  label: string;
  bar: string;
} {
  if (score >= 80) {
    return {
      text: "text-[#16A34A]",
      label: "Strong Match",
      bar: "bg-[#16A34A]",
    };
  }
  if (score >= 60) {
    return {
      text: "text-[#D97706]",
      label: "Needs Tailoring",
      bar: "bg-[#D97706]",
    };
  }
  return {
    text: "text-[#DC2626]",
    label: "Major Gaps",
    bar: "bg-[#DC2626]",
  };
}

function StatusLabel({ status }: { status: AtsCheckItem["status"] }) {
  if (status === "pass") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A34A] whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Pass</span>
      </span>
    );
  }
  if (status === "warning") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D97706] whitespace-nowrap shrink-0">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>Warning</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DC2626] whitespace-nowrap shrink-0">
      <XCircle className="h-4 w-4 shrink-0" />
      <span>Fail</span>
    </span>
  );
}

function SectionRatingLabel({ rating }: { rating: SectionFeedback["rating"] }) {
  if (rating === "strong") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A34A] whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Strong</span>
      </span>
    );
  }
  if (rating === "needs_work") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D97706] whitespace-nowrap shrink-0">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>Needs Work</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DC2626] whitespace-nowrap shrink-0">
      <XCircle className="h-4 w-4 shrink-0" />
      <span>Missing</span>
    </span>
  );
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored in restricted frames
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#16A34A]" />
          <span className="text-[#16A34A]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-slate-400" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function AnalysisReport({
  analysis,
  targetRole,
  fileName,
  onEditInputs,
  onSendBulletToStudio,
  onOpenCoverPitch,
}: AnalysisReportProps) {
  const [subTab, setSubTab] = useState<ReportSubTab>("overview");
  const overallTone = getScoreTone(analysis.overallScore);

  const categoryEntries = [
    {
      label: "Impact & Metrics",
      data: analysis.categoryScores.impactAndMetrics,
    },
    {
      label: "Keyword Alignment",
      data: analysis.categoryScores.keywordAlignment,
    },
    {
      label: "Clarity & Formatting",
      data: analysis.categoryScores.clarityAndFormatting,
    },
    {
      label: "Role Relevance",
      data: analysis.categoryScores.roleRelevance,
    },
  ];

  const passCount = analysis.atsChecklist.filter((c) => c.status === "pass").length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">{fileName}</span>
          <span aria-hidden="true">·</span>
          <span>Target: {targetRole}</span>
          <span aria-hidden="true">·</span>
          <span>{analysis.candidateSummary.yearsExperienceEstimate}</span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCoverPitch}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Generate Cover Pitch</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onEditInputs}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Edit Resume / JD</span>
          </button>
        </div>
      </div>

      {/* Executive Summary & Score Strip */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-200">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{analysis.candidateSummary.currentTitle}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${overallTone.text}`}>
                {overallTone.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {passCount}/{analysis.atsChecklist.length} ATS checks passed
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {analysis.candidateSummary.detectedName || "Candidate Analysis"}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {analysis.candidateSummary.overallVerdict}
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              <span className="font-medium text-slate-700">Key strengths: </span>
              {analysis.candidateSummary.topStrengthsSummary}
            </p>
          </div>

          <div className="lg:text-right shrink-0 flex lg:flex-col items-baseline lg:items-end gap-3 lg:gap-1 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
            <span className="text-xs font-medium text-slate-500">
              Overall ATS & Fit Score
            </span>
            <div className="flex items-baseline gap-1">
              <span
                className={`font-mono text-4xl font-semibold tabular-nums ${overallTone.text}`}
              >
                {analysis.overallScore}
              </span>
              <span className="font-mono text-sm text-slate-400 tabular-nums">
                /100
              </span>
            </div>
          </div>
        </div>

        {/* 4-Column Category Breakdown Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50/50">
          {categoryEntries.map((item) => {
            const tone = getScoreTone(item.data.score);
            return (
              <div key={item.label} className="p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-600">
                      {item.label}
                    </span>
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${tone.text}`}
                    >
                      {item.data.score}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${tone.bar}`}
                      style={{ width: `${Math.min(100, Math.max(0, item.data.score))}%` }}
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.data.summary}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Report Navigation Tabs */}
      <div
        className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-full sm:w-fit overflow-x-auto"
        role="tablist"
        aria-label="Analysis report sections"
      >
        {[
          { id: "overview" as const, label: "Overview & ATS" },
          {
            id: "keywords" as const,
            label: `Keywords (${analysis.keywordAnalysis.missingKeywords.length} gaps)`,
          },
          {
            id: "bullets" as const,
            label: `Bullet Rewrites (${analysis.bulletImprovements.length})`,
          },
          {
            id: "interview" as const,
            label: `Interview Prep (${analysis.interviewPrepQuestions.length})`,
          },
        ].map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {subTab === "overview" && (
        <div className="space-y-6">
          {/* Tailored Professional Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Tailored Professional Summary Rewrite
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ready-to-paste positioning aligned to {targetRole}
                </p>
              </div>
              <CopyButton text={analysis.tailoredSummaryRewrite} label="Copy Summary" />
            </div>
            <p className="mt-4 text-sm text-slate-800 leading-relaxed">
              {analysis.tailoredSummaryRewrite}
            </p>
          </section>

          {/* ATS Checklist Table */}
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-display text-base font-semibold text-slate-900">
                ATS Readiness Audit
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Structural and formatting checks evaluated for automated screening systems
              </p>
            </div>
            <div className="divide-y divide-slate-200">
              {analysis.atsChecklist.map((item, idx) => (
                <div
                  key={`${item.check}-${idx}`}
                  className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900">
                      {item.check}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                  <StatusLabel status={item.status} />
                </div>
              ))}
            </div>
          </section>

          {/* Section-by-Section Feedback */}
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Section-by-Section Diagnostics
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {analysis.sectionFeedback.map((sec, idx) => (
                <div key={`${sec.sectionName}-${idx}`} className="p-6 space-y-2.5">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {sec.sectionName}
                    </h3>
                    <SectionRatingLabel rating={sec.rating} />
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {sec.summary}
                  </p>
                  {sec.actionableFixes.length > 0 && (
                    <ul className="pt-1 space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                      {sec.actionableFixes.map((fix, fixIdx) => (
                        <li key={fixIdx} className="leading-relaxed">
                          {fix}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {subTab === "keywords" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Missing Keywords Table */}
          <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Missing or Underrepresented Keywords
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Skills and concepts expected for {targetRole} not clearly evidenced
                </p>
              </div>
              <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
                {analysis.keywordAnalysis.missingKeywords.length} items
              </span>
            </div>

            {analysis.keywordAnalysis.missingKeywords.length === 0 ? (
              <div className="p-6 text-sm text-slate-600">
                No major keyword gaps detected against this target benchmark.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {analysis.keywordAnalysis.missingKeywords.map((item, idx) => (
                  <div key={`${item.keyword}-${idx}`} className="px-6 py-4 space-y-1">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm font-semibold text-slate-900">
                        {item.keyword}
                      </span>
                      <span
                        className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                          item.importance === "critical"
                            ? "text-[#DC2626]"
                            : "text-[#D97706]"
                        }`}
                      >
                        {item.importance === "critical"
                          ? "Critical Gap"
                          : "Recommended"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.context}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Matched Keywords & Tools */}
          <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Matched Keywords
                </h2>
                <span className="font-mono text-xs tabular-nums text-[#16A34A] font-medium">
                  {analysis.keywordAnalysis.matchedKeywords.length} matched
                </span>
              </div>
              {analysis.keywordAnalysis.matchedKeywords.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No direct keyword matches detected.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1">
                  {analysis.keywordAnalysis.matchedKeywords.map((kw, idx) => (
                    <div
                      key={`${kw}-${idx}`}
                      className="flex items-center gap-2 text-xs text-slate-700 min-w-0"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                      <span className="truncate">{kw}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Detected Tools & Stack
                </h3>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {analysis.keywordAnalysis.domainToolsFound.length} detected
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {analysis.keywordAnalysis.domainToolsFound.length > 0
                  ? analysis.keywordAnalysis.domainToolsFound.join(" · ")
                  : "No specific domain tools extracted."}
              </p>
            </div>
          </section>
        </div>
      )}

      {subTab === "bullets" && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-semibold text-slate-900">
              High-Impact Bullet Rewrites
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Rewritten using measurable outcomes; replace bracketed placeholders like [X%] with your true figures
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {analysis.bulletImprovements.map((item, idx) => (
              <div key={idx} className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-800">{item.section}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.issue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CopyButton text={item.improved} label="Copy Improved" />
                    <button
                      type="button"
                      onClick={() => onSendBulletToStudio(item.original)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#1D4ED8] hover:bg-[#1D4ED8]/5 transition-colors whitespace-nowrap shrink-0"
                    >
                      Refine in Studio
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500 mb-1.5">
                      Original Bullet
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {item.original}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#1D4ED8]/25 bg-[#1D4ED8]/[0.03] p-4">
                    <p className="text-xs font-medium text-[#1D4ED8] mb-1.5">
                      Improved Version
                    </p>
                    <p className="text-sm text-slate-900 font-medium leading-relaxed">
                      {item.improved}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-medium text-slate-700">Why this works: </span>
                  {item.rationale}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {subTab === "interview" && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Tailored Interview Preparation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Likely probing questions grounded in your resume claims and target role gaps
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {analysis.interviewPrepQuestions.map((q, idx) => (
              <div key={idx} className="p-6 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums text-slate-400">
                    0{idx + 1}.
                  </span>
                  <span className="font-medium text-[#1D4ED8]">{q.focusArea}</span>
                </div>
                <p className="text-base font-medium text-slate-900 leading-snug">
                  {q.question}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <span className="font-medium text-slate-700">Coaching angle: </span>
                  {q.coachingTip}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
