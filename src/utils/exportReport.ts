import type { ResumeAnalysisResult } from "../types/resume";

export function buildMarkdownReport(
  analysis: ResumeAnalysisResult,
  targetRole: string,
  fileName: string
): string {
  const lines: string[] = [];

  lines.push(`# Draftline Resume Analysis Report`);
  lines.push(`- **Candidate:** ${analysis.candidateSummary.detectedName}`);
  lines.push(`- **Current Title:** ${analysis.candidateSummary.currentTitle}`);
  lines.push(`- **Target Role:** ${targetRole}`);
  lines.push(`- **Source:** ${fileName}`);
  lines.push(`- **Overall ATS & Fit Score:** ${analysis.overallScore}/100`);
  lines.push("");

  lines.push(`## Executive Verdict`);
  lines.push(analysis.candidateSummary.overallVerdict);
  lines.push("");
  lines.push(`**Top Strengths:** ${analysis.candidateSummary.topStrengthsSummary}`);
  lines.push("");

  lines.push(`## Score Breakdown`);
  lines.push(
    `- **Impact & Metrics:** ${analysis.categoryScores.impactAndMetrics.score}/100 — ${analysis.categoryScores.impactAndMetrics.summary}`
  );
  lines.push(
    `- **Keyword Alignment:** ${analysis.categoryScores.keywordAlignment.score}/100 — ${analysis.categoryScores.keywordAlignment.summary}`
  );
  lines.push(
    `- **Clarity & Formatting:** ${analysis.categoryScores.clarityAndFormatting.score}/100 — ${analysis.categoryScores.clarityAndFormatting.summary}`
  );
  lines.push(
    `- **Role Relevance:** ${analysis.categoryScores.roleRelevance.score}/100 — ${analysis.categoryScores.roleRelevance.summary}`
  );
  lines.push("");

  lines.push(`## Tailored Professional Summary`);
  lines.push(`> ${analysis.tailoredSummaryRewrite}`);
  lines.push("");

  lines.push(`## ATS Readiness Checklist`);
  for (const item of analysis.atsChecklist) {
    lines.push(`- **[${item.status.toUpperCase()}] ${item.check}:** ${item.detail}`);
  }
  lines.push("");

  lines.push(`## Keyword Gap Analysis`);
  lines.push(
    `**Matched Keywords:** ${analysis.keywordAnalysis.matchedKeywords.join(", ") || "None detected"}`
  );
  lines.push("");
  lines.push(`**Missing Keywords:**`);
  for (const mk of analysis.keywordAnalysis.missingKeywords) {
    lines.push(`- **${mk.keyword}** (${mk.importance}): ${mk.context}`);
  }
  lines.push("");

  lines.push(`## High-Impact Bullet Rewrites`);
  for (const b of analysis.bulletImprovements) {
    lines.push(`### ${b.section}`);
    lines.push(`- **Original:** ${b.original}`);
    lines.push(`- **Issue:** ${b.issue}`);
    lines.push(`- **Improved:** ${b.improved}`);
    lines.push(`- **Why it works:** ${b.rationale}`);
    lines.push("");
  }

  lines.push(`## Section-by-Section Feedback`);
  for (const sec of analysis.sectionFeedback) {
    lines.push(`### ${sec.sectionName} (${sec.rating.replace("_", " ")})`);
    lines.push(sec.summary);
    for (const fix of sec.actionableFixes) {
      lines.push(`- ${fix}`);
    }
    lines.push("");
  }

  lines.push(`## Tailored Interview Prep Questions`);
  for (const q of analysis.interviewPrepQuestions) {
    lines.push(`- **${q.focusArea}:** ${q.question}`);
    lines.push(`  - *Coaching tip:* ${q.coachingTip}`);
  }

  return lines.join("\n");
}

export function downloadMarkdownReport(
  analysis: ResumeAnalysisResult,
  targetRole: string,
  fileName: string
): void {
  const markdown = buildMarkdownReport(analysis, targetRole, fileName);
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const safeSlug = targetRole
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  anchor.href = url;
  anchor.download = `draftline-report-${safeSlug || "resume"}.md`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
