import {
  FileSearch,
  Sparkles,
  Mail,
  Clock,
  Menu,
  X,
} from "lucide-react";
import type { ResumeAnalysisResult } from "../types/resume";

export type WorkspaceTab = "analyzer" | "bullets" | "pitch" | "history";

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  currentAnalysis: ResumeAnalysisResult | null;
  currentTargetRole: string;
  historyCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: typeof FileSearch;
}> = [
  { id: "analyzer", label: "Analyze & Report", icon: FileSearch },
  { id: "bullets", label: "Bullet Studio", icon: Sparkles },
  { id: "pitch", label: "Cover Pitch", icon: Mail },
  { id: "history", label: "Saved History", icon: Clock },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  currentAnalysis,
  currentTargetRole,
  historyCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div>
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab("analyzer");
              onCloseMobile();
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Draftline
          </a>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="px-3 py-5 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? "bg-[#1D4ED8]/8 text-[#1D4ED8]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-[#1D4ED8]" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === "history" && historyCount > 0 && (
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200">
        {currentAnalysis ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-medium text-slate-500 truncate">
              Active Scan
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 truncate">
              {currentAnalysis.candidateSummary.detectedName || "Candidate Resume"}
            </p>
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-600">
              <span className="truncate max-w-[140px]">{currentTargetRole}</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {currentAnalysis.overallScore}/100
              </span>
            </div>
          </div>
        ) : (
          <div className="px-2 py-1 text-xs text-slate-500 leading-relaxed">
            Upload a resume or load a sample preset to inspect ATS score, missing skills, and bullet rewrites.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

export function MobileMenuButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open navigation menu"
      className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
    >
      <Menu className="h-5 w-5" />
    </button>
  );
}
