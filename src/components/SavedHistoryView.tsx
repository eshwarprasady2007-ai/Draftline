import { useState } from "react";
import { Search, Trash2, ArrowUpRight, FileSearch } from "lucide-react";
import type { SavedAnalysisRecord } from "../types/resume";

interface SavedHistoryViewProps {
  records: SavedAnalysisRecord[];
  onLoadRecord: (record: SavedAnalysisRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onStartNewScan: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function SavedHistoryView({
  records,
  onLoadRecord,
  onDeleteRecord,
  onClearAll,
  onStartNewScan,
}: SavedHistoryViewProps) {
  const [query, setQuery] = useState("");

  const filtered = records.filter((rec) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      rec.targetRole.toLowerCase().includes(q) ||
      rec.fileName.toLowerCase().includes(q) ||
      rec.analysis.candidateSummary.detectedName.toLowerCase().includes(q)
    );
  });

  if (records.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <FileSearch className="mx-auto h-9 w-9 text-slate-300" />
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
            No saved resume scans yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Completed resume analyses are automatically saved in this browser so you can compare scores across revisions and job postings.
          </p>
          <button
            type="button"
            onClick={onStartNewScan}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] transition-colors"
          >
            Run First Analysis
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Saved Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare ATS scores across resume versions and target roles stored locally in this browser.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role or candidate..."
              aria-label="Search saved analyses"
              className="w-56 sm:w-64 rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onClearAll}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#DC2626] hover:border-[#DC2626]/30 transition-colors whitespace-nowrap shrink-0"
          >
            Clear All
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Candidate & File</th>
                <th className="py-3 px-4">Target Role</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">ATS Score</th>
                <th className="py-3 px-4 text-right">Impact</th>
                <th className="py-3 px-4 text-right">Keywords</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No saved analyses match "{query}".
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => {
                  const score = rec.analysis.overallScore;
                  const scoreTone =
                    score >= 80
                      ? "text-[#16A34A]"
                      : score >= 60
                        ? "text-[#D97706]"
                        : "text-[#DC2626]";

                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5 min-w-[200px]">
                        <p className="font-medium text-slate-900 truncate max-w-[220px]">
                          {rec.analysis.candidateSummary.detectedName || "Candidate"}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-[220px]">
                          {rec.fileName}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 min-w-[180px]">
                        <p className="truncate max-w-[220px]">{rec.targetRole}</p>
                        <p className="text-xs text-slate-500">
                          {rec.hasJobDescription ? "Matched against JD" : "Role benchmark"}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap font-mono tabular-nums">
                        {formatDate(rec.createdAt)}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${scoreTone}`}
                      >
                        {score}/100
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {rec.analysis.categoryScores.impactAndMetrics.score}%
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {rec.analysis.categoryScores.keywordAlignment.score}%
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onLoadRecord(rec)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#1D4ED8] transition-colors"
                          >
                            <span>Open</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            aria-label={`Delete analysis for ${rec.targetRole}`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#DC2626] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
