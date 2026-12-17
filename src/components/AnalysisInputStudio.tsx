import { useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  X,
  ArrowRight,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { SAMPLE_PRESETS } from "../data/samplePresets";

export interface SelectedFilePayload {
  fileName: string;
  mimeType: string;
  fileBase64: string;
  sizeBytes: number;
}

interface AnalysisInputStudioProps {
  inputMode: "upload" | "paste";
  onChangeInputMode: (mode: "upload" | "paste") => void;
  selectedFile: SelectedFilePayload | null;
  onSelectFile: (file: SelectedFilePayload | null) => void;
  resumeText: string;
  onChangeResumeText: (val: string) => void;
  targetRole: string;
  onChangeTargetRole: (val: string) => void;
  experienceLevel: string;
  onChangeExperienceLevel: (val: string) => void;
  jobDescription: string;
  onChangeJobDescription: (val: string) => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onAnalyze: () => void;
  onReset: () => void;
}

const EXPERIENCE_LEVELS = [
  "Entry / Graduate (0-2 years)",
  "Mid-Level (2-5 years)",
  "Senior (5-8 years)",
  "Staff / Principal (8+ years)",
  "Director / Executive",
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AnalysisInputStudio({
  inputMode,
  onChangeInputMode,
  selectedFile,
  onSelectFile,
  resumeText,
  onChangeResumeText,
  targetRole,
  onChangeTargetRole,
  experienceLevel,
  onChangeExperienceLevel,
  jobDescription,
  onChangeJobDescription,
  isAnalyzing,
  errorMessage,
  onAnalyze,
  onReset,
}: AnalysisInputStudioProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileReadError, setFileReadError] = useState<string | null>(null);

  const handleFileObject = (file: File) => {
    setFileReadError(null);
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setFileReadError("File exceeds the 10 MB limit. Please upload a smaller file.");
      return;
    }

    const lower = file.name.toLowerCase();
    const allowed =
      lower.endsWith(".pdf") ||
      lower.endsWith(".docx") ||
      lower.endsWith(".txt") ||
      lower.endsWith(".md");
    if (!allowed) {
      setFileReadError("Unsupported format. Please upload a PDF, DOCX, TXT, or MD file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      onSelectFile({
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileBase64: base64,
        sizeBytes: file.size,
      });
    };
    reader.onerror = () => {
      setFileReadError("Could not read the selected file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const applyPreset = (presetId: string) => {
    const preset = SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setFileReadError(null);
    onSelectFile(null);
    onChangeInputMode("paste");
    onChangeResumeText(preset.resumeText);
    onChangeTargetRole(preset.targetRole);
    onChangeExperienceLevel(preset.experienceLevel);
    onChangeJobDescription(preset.jobDescription);
  };

  const hasResumeReady =
    inputMode === "upload" ? Boolean(selectedFile) : resumeText.trim().length >= 40;
  const canSubmit = hasResumeReady && !isAnalyzing;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Analyze Resume Against Role Requirements
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Upload a PDF, DOCX, or plain-text resume and pair it with a target job description for ATS diagnostics, keyword gap mapping, and concrete bullet rewrites.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <span className="text-xs font-medium text-slate-500">Quick sample:</span>
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              disabled={isAnalyzing}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {(errorMessage || fileReadError) && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/5 px-4 py-3.5 text-sm text-[#991B1B]"
        >
          <AlertCircle className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="font-medium text-[#991B1B]">Unable to complete scan</p>
            <p className="mt-0.5 text-[#991B1B]/90">{fileReadError || errorMessage}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Resume Source */}
        <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  1. Candidate Resume
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  PDF, DOCX, TXT, or Markdown up to 10 MB
                </p>
              </div>

              <div
                className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0"
                role="tablist"
                aria-label="Resume input method"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === "upload"}
                  onClick={() => onChangeInputMode("upload")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    inputMode === "upload"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === "paste"}
                  onClick={() => onChangeInputMode("paste")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    inputMode === "paste"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Paste Text
                </button>
              </div>
            </div>

            {inputMode === "upload" ? (
              <div className="mt-5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileObject(file);
                    e.target.value = "";
                  }}
                />

                {selectedFile ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#1D4ED8] shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {selectedFile.fileName}
                        </p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          {formatBytes(selectedFile.sizeBytes)} · Ready for analysis
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectFile(null)}
                      aria-label="Remove uploaded file"
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFileObject(file);
                    }}
                    className={`cursor-pointer rounded-xl border border-dashed px-6 py-14 text-center transition-colors ${
                      isDragging
                        ? "border-[#1D4ED8] bg-[#1D4ED8]/5"
                        : "border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50"
                    }`}
                  >
                    <UploadCloud className="mx-auto h-8 w-8 text-slate-400" />
                    <p className="mt-3 text-sm font-medium text-slate-900">
                      Drop your resume file here, or{" "}
                      <span className="text-[#1D4ED8] underline underline-offset-2">
                        browse computer
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      PDF layouts are inspected visually and structurally
                    </p>
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1.5">
                  <p className="font-medium text-slate-700">What gets evaluated:</p>
                  <p>
                    Section hierarchy, ATS parseability, measurable impact density, missing role keywords, and line-by-line bullet rewrites.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                <label htmlFor="resume-textarea" className="sr-only">
                  Paste resume text
                </label>
                <textarea
                  id="resume-textarea"
                  value={resumeText}
                  onChange={(e) => onChangeResumeText(e.target.value)}
                  rows={14}
                  placeholder="Paste your complete resume text here (Summary, Experience, Skills, Education)..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none leading-relaxed resize-y"
                />
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                  <span>{resumeText.trim().length} characters</span>
                  <span>
                    {resumeText.trim().length < 40
                      ? "Minimum 40 characters required"
                      : "Ready"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Target Role & Job Description */}
        <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="pb-4 border-b border-slate-200">
              <h2 className="font-display text-base font-semibold text-slate-900">
                2. Target Role & Job Description
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Paste a job posting for exact keyword gap scoring, or specify your target role
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="target-role-input"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Target Role Title
                </label>
                <input
                  id="target-role-input"
                  type="text"
                  value={targetRole}
                  onChange={(e) => onChangeTargetRole(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="experience-level-select"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Seniority Benchmark
                </label>
                <select
                  id="experience-level-select"
                  value={experienceLevel}
                  onChange={(e) => onChangeExperienceLevel(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                >
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="job-description-textarea"
                  className="block text-xs font-medium text-slate-700"
                >
                  Job Description (Optional but recommended)
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  {jobDescription.trim().length > 0
                    ? `${jobDescription.trim().length} chars`
                    : "Role benchmark mode"}
                </span>
              </div>
              <textarea
                id="job-description-textarea"
                value={jobDescription}
                onChange={(e) => onChangeJobDescription(e.target.value)}
                rows={9}
                placeholder="Paste the responsibilities and requirements from the job posting..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none leading-relaxed resize-y"
              />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onReset}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={onAnalyze}
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <span>{isAnalyzing ? "Analyzing Resume..." : "Analyze Resume"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>

      {isAnalyzing && <AnalysisSkeleton />}
    </div>
  );
}

function AnalysisSkeleton() {
  return (
    <div
      aria-live="polite"
      aria-label="Analyzing resume"
      className="rounded-xl border border-slate-200 bg-white p-6 space-y-6 animate-pulse"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-2.5">
          <div className="h-5 w-56 bg-slate-200 rounded" />
          <div className="h-4 w-80 bg-slate-100 rounded" />
        </div>
        <div className="h-12 w-28 bg-slate-200 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((idx) => (
          <div key={idx} className="rounded-lg border border-slate-200 p-4 space-y-2">
            <div className="h-3.5 w-28 bg-slate-200 rounded" />
            <div className="h-6 w-16 bg-slate-200 rounded" />
            <div className="h-3 w-full bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
