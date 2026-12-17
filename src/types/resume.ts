export type CheckStatus = "pass" | "warning" | "fail";
export type SectionRating = "strong" | "needs_work" | "missing";
export type KeywordImportance = "critical" | "recommended";

export interface CategoryScore {
  score: number;
  summary: string;
}

export interface AtsCheckItem {
  check: string;
  status: CheckStatus;
  detail: string;
}

export interface MissingKeyword {
  keyword: string;
  importance: KeywordImportance;
  context: string;
}

export interface BulletImprovement {
  section: string;
  original: string;
  issue: string;
  improved: string;
  rationale: string;
}

export interface SectionFeedback {
  sectionName: string;
  rating: SectionRating;
  summary: string;
  actionableFixes: string[];
}

export interface InterviewQuestion {
  question: string;
  focusArea: string;
  coachingTip: string;
}

export interface ResumeAnalysisResult {
  candidateSummary: {
    detectedName: string;
    currentTitle: string;
    yearsExperienceEstimate: string;
    topStrengthsSummary: string;
    overallVerdict: string;
  };
  overallScore: number;
  categoryScores: {
    impactAndMetrics: CategoryScore;
    keywordAlignment: CategoryScore;
    clarityAndFormatting: CategoryScore;
    roleRelevance: CategoryScore;
  };
  atsChecklist: AtsCheckItem[];
  keywordAnalysis: {
    matchedKeywords: string[];
    missingKeywords: MissingKeyword[];
    domainToolsFound: string[];
  };
  bulletImprovements: BulletImprovement[];
  sectionFeedback: SectionFeedback[];
  tailoredSummaryRewrite: string;
  interviewPrepQuestions: InterviewQuestion[];
  extractedResumePreview?: string;
}

export interface SavedAnalysisRecord {
  id: string;
  createdAt: string;
  fileName: string;
  targetRole: string;
  experienceLevel: string;
  hasJobDescription: boolean;
  jobDescriptionSnippet: string;
  resumeTextSnapshot: string;
  jobDescriptionSnapshot: string;
  analysis: ResumeAnalysisResult;
}

export type BulletFocus =
  | "impact_metrics"
  | "leadership_ownership"
  | "technical_depth"
  | "concise_ats";

export interface BulletRewriteOption {
  angle: string;
  rewritten: string;
  whyItWorks: string;
}

export interface BulletRewriteResponse {
  diagnosis: string;
  options: BulletRewriteOption[];
}

export type CoverPitchTone =
  | "direct_executive"
  | "warm_collaborative"
  | "technical_specialist";

export interface CoverPitchResponse {
  subjectLine: string;
  coverLetter: string;
  recruiterInMail: string;
  keySellingPoints: string[];
}
