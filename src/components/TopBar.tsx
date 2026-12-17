import { Download, Plus } from "lucide-react";
import type { WorkspaceTab } from "./Sidebar";
import { MobileMenuButton } from "./Sidebar";

interface TopBarProps {
  activeTab: WorkspaceTab;
  hasReport: boolean;
  targetRole: string;
  onOpenMobileMenu: () => void;
  onExportReport: () => void;
  onStartNewScan: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  analyzer: "Resume Analyzer",
  bullets: "Bullet Studio",
  pitch: "Cover Pitch",
  history: "Saved History",
};

export function TopBar({
  activeTab,
  hasReport,
  targetRole,
  onOpenMobileMenu,
  onExportReport,
  onStartNewScan,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8">
      <div className="flex items-center gap-3 min-w-0">
        <MobileMenuButton onOpen={onOpenMobileMenu} />
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 whitespace-nowrap shrink-0">
            Workspace
          </span>
          <span className="text-slate-300" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-slate-900 truncate">
            {TAB_TITLES[activeTab]}
          </span>
          {activeTab === "analyzer" && hasReport && targetRole && (
            <>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="hidden sm:inline text-slate-600 truncate max-w-[240px]">
                {targetRole}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {activeTab === "analyzer" && hasReport ? (
          <button
            type="button"
            onClick={onExportReport}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Export Report</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartNewScan}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>New Analysis</span>
          </button>
        )}
      </div>
    </header>
  );
}
