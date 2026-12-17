import { useEffect, useState } from "react";
import { Sidebar, type WorkspaceTab } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import {
  AnalysisInputStudio,
  type SelectedFilePayload,
} from "./components/AnalysisInputStudio";
import { AnalysisReport } from "./components/AnalysisReport";
import { BulletStudio } from "./components/BulletStudio";
import { CoverPitchStudio } from "./components/CoverPitchStudio";
import { SavedHistoryView } from "./components/SavedHistoryView";
import { downloadMarkdownReport } from "./utils/exportReport";
import type {
  ResumeAnalysisResult,
  SavedAnalysisRecord,
} from "./types/resume";

const STORAGE_KEY = "draftline_resume_history_v1";

function loadInitialHistory(): SavedAnalysisRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedAnalysisRecord[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("analyzer");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Input Studio state
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [selectedFile, setSelectedFile] = useState<SelectedFilePayload | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("Senior Full-Stack Software Engineer");
  const [experienceLevel, setExperienceLevel] = useState("Senior (5-8 years)");
  const [jobDescription, setJobDescription] = useState("");

  // Active Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [currentAnalysis, setCurrentAnalysis] =
    useState<ResumeAnalysisResult | null>(null);
  const [activeSourceName, setActiveSourceName] = useState("Pasted Resume");
  const [showReport, setShowReport] = useState(false);

  // Bullet Studio & Cover Pitch shared state
  const [studioBulletText, setStudioBulletText] = useState("");

  // Saved History
  const [history, setHistory] = useState<SavedAnalysisRecord[]>(loadInitialHistory);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 25)));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const handleAnalyze = async () => {
    setAnalyzeError(null);
    setIsAnalyzing(true);

    const sourceLabel =
      inputMode === "upload" && selectedFile
        ? selectedFile.fileName
        : "Pasted Resume";

    try {
      const payload =
        inputMode === "upload" && selectedFile
          ? {
              fileName: selectedFile.fileName,
              mimeType: selectedFile.mimeType,
              fileBase64: selectedFile.fileBase64,
              targetRole,
              experienceLevel,
              jobDescription,
            }
          : {
              resumeText,
              targetRole,
              experienceLevel,
              jobDescription,
            };

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Analysis failed. Please try again.");
      }

      const result = data as ResumeAnalysisResult;
      const snapshotText =
        resumeText.trim() || result.extractedResumePreview || "";

      setCurrentAnalysis(result);
      setActiveSourceName(sourceLabel);
      setShowReport(true);

      const newRecord: SavedAnalysisRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        fileName: sourceLabel,
        targetRole: targetRole.trim() || "Target Industry Role",
        experienceLevel,
        hasJobDescription: jobDescription.trim().length > 0,
        jobDescriptionSnippet: jobDescription.trim().slice(0, 140),
        resumeTextSnapshot: snapshotText,
        jobDescriptionSnapshot: jobDescription.trim(),
        analysis: result,
      };
      setHistory((prev) => [newRecord, ...prev].slice(0, 25));
    } catch (err) {
      setAnalyzeError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while analyzing the resume."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleResetInputs = () => {
    setSelectedFile(null);
    setResumeText("");
    setJobDescription("");
    setAnalyzeError(null);
  };

  const handleStartNewScan = () => {
    setActiveTab("analyzer");
    setShowReport(false);
    setAnalyzeError(null);
  };

  const handleLoadHistoryRecord = (record: SavedAnalysisRecord) => {
    setCurrentAnalysis(record.analysis);
    setActiveSourceName(record.fileName);
    setTargetRole(record.targetRole);
    setExperienceLevel(record.experienceLevel);
    if (record.resumeTextSnapshot) {
      setResumeText(record.resumeTextSnapshot);
      setInputMode("paste");
      setSelectedFile(null);
    }
    setJobDescription(record.jobDescriptionSnapshot);
    setShowReport(true);
    setActiveTab("analyzer");
  };

  const handleDeleteHistoryRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const activeResumeContext =
    resumeText.trim() || currentAnalysis?.extractedResumePreview || "";

  const suggestedBullets =
    currentAnalysis?.bulletImprovements.map((b) => b.original) ?? [];

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        currentAnalysis={currentAnalysis}
        currentTargetRole={targetRole}
        historyCount={history.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          hasReport={Boolean(currentAnalysis && showReport)}
          targetRole={targetRole}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onExportReport={() => {
            if (currentAnalysis) {
              downloadMarkdownReport(
                currentAnalysis,
                targetRole,
                activeSourceName
              );
            }
          }}
          onStartNewScan={handleStartNewScan}
        />

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          {activeTab === "analyzer" && (
            <>
              {currentAnalysis && showReport ? (
                <AnalysisReport
                  analysis={currentAnalysis}
                  targetRole={targetRole}
                  fileName={activeSourceName}
                  onEditInputs={() => setShowReport(false)}
                  onSendBulletToStudio={(bullet) => {
                    setStudioBulletText(bullet);
                    setActiveTab("bullets");
                  }}
                  onOpenCoverPitch={() => setActiveTab("pitch")}
                />
              ) : (
                <div className="space-y-6">
                  {currentAnalysis && !showReport && (
                    <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3">
                      <p className="text-xs sm:text-sm text-slate-600">
                        Previous report for{" "}
                        <span className="font-medium text-slate-900">
                          {currentAnalysis.candidateSummary.detectedName}
                        </span>{" "}
                        is ready.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowReport(true)}
                        className="text-xs sm:text-sm font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
                      >
                        Return to Report
                      </button>
                    </div>
                  )}

                  <AnalysisInputStudio
                    inputMode={inputMode}
                    onChangeInputMode={setInputMode}
                    selectedFile={selectedFile}
                    onSelectFile={setSelectedFile}
                    resumeText={resumeText}
                    onChangeResumeText={setResumeText}
                    targetRole={targetRole}
                    onChangeTargetRole={setTargetRole}
                    experienceLevel={experienceLevel}
                    onChangeExperienceLevel={setExperienceLevel}
                    jobDescription={jobDescription}
                    onChangeJobDescription={setJobDescription}
                    isAnalyzing={isAnalyzing}
                    errorMessage={analyzeError}
                    onAnalyze={handleAnalyze}
                    onReset={handleResetInputs}
                  />
                </div>
              )}
            </>
          )}

          {activeTab === "bullets" && (
            <BulletStudio
              bulletText={studioBulletText}
              onChangeBulletText={setStudioBulletText}
              targetRole={targetRole}
              jobDescription={jobDescription}
              suggestedBullets={suggestedBullets}
            />
          )}

          {activeTab === "pitch" && (
            <CoverPitchStudio
              resumeSnapshot={activeResumeContext}
              targetRole={targetRole}
              jobDescription={jobDescription}
            />
          )}

          {activeTab === "history" && (
            <SavedHistoryView
              records={history}
              onLoadRecord={handleLoadHistoryRecord}
              onDeleteRecord={handleDeleteHistoryRecord}
              onClearAll={handleClearHistory}
              onStartNewScan={handleStartNewScan}
            />
          )}
        </main>
      </div>
    </div>
  );
}
