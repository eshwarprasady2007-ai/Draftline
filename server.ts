import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mammoth from "mammoth";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: unknown }).status)
          : undefined;
      const isTransient = status === 500 || status === 502 || status === 503 || status === 504;
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage =
    err instanceof Error ? err.message : "An unexpected error occurred while analyzing.";
  const status =
    typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status?: unknown }).status) || 500
      : 500;

  if (status === 403 || rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message:
        "Gemini API key validation failed. Please verify your GEMINI_API_KEY in the Settings > Secrets panel.",
    };
  }
  if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "Gemini API rate limit or quota reached. Wait a moment and try again, or verify your billing tier in Settings > Secrets.",
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

const analysisResponseSchema = {
  type: "object",
  properties: {
    candidateSummary: {
      type: "object",
      properties: {
        detectedName: { type: "string" },
        currentTitle: { type: "string" },
        yearsExperienceEstimate: { type: "string" },
        topStrengthsSummary: { type: "string" },
        overallVerdict: { type: "string" },
      },
      required: [
        "detectedName",
        "currentTitle",
        "yearsExperienceEstimate",
        "topStrengthsSummary",
        "overallVerdict",
      ],
    },
    overallScore: { type: "integer" },
    categoryScores: {
      type: "object",
      properties: {
        impactAndMetrics: {
          type: "object",
          properties: {
            score: { type: "integer" },
            summary: { type: "string" },
          },
          required: ["score", "summary"],
        },
        keywordAlignment: {
          type: "object",
          properties: {
            score: { type: "integer" },
            summary: { type: "string" },
          },
          required: ["score", "summary"],
        },
        clarityAndFormatting: {
          type: "object",
          properties: {
            score: { type: "integer" },
            summary: { type: "string" },
          },
          required: ["score", "summary"],
        },
        roleRelevance: {
          type: "object",
          properties: {
            score: { type: "integer" },
            summary: { type: "string" },
          },
          required: ["score", "summary"],
        },
      },
      required: [
        "impactAndMetrics",
        "keywordAlignment",
        "clarityAndFormatting",
        "roleRelevance",
      ],
    },
    atsChecklist: {
      type: "array",
      items: {
        type: "object",
        properties: {
          check: { type: "string" },
          status: { type: "string", enum: ["pass", "warning", "fail"] },
          detail: { type: "string" },
        },
        required: ["check", "status", "detail"],
      },
    },
    keywordAnalysis: {
      type: "object",
      properties: {
        matchedKeywords: {
          type: "array",
          items: { type: "string" },
        },
        missingKeywords: {
          type: "array",
          items: {
            type: "object",
            properties: {
              keyword: { type: "string" },
              importance: { type: "string", enum: ["critical", "recommended"] },
              context: { type: "string" },
            },
            required: ["keyword", "importance", "context"],
          },
        },
        domainToolsFound: {
          type: "array",
          items: { type: "string" },
        },
      },
      required: ["matchedKeywords", "missingKeywords", "domainToolsFound"],
    },
    bulletImprovements: {
      type: "array",
      items: {
        type: "object",
        properties: {
          section: { type: "string" },
          original: { type: "string" },
          issue: { type: "string" },
          improved: { type: "string" },
          rationale: { type: "string" },
        },
        required: ["section", "original", "issue", "improved", "rationale"],
      },
    },
    sectionFeedback: {
      type: "array",
      items: {
        type: "object",
        properties: {
          sectionName: { type: "string" },
          rating: { type: "string", enum: ["strong", "needs_work", "missing"] },
          summary: { type: "string" },
          actionableFixes: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["sectionName", "rating", "summary", "actionableFixes"],
      },
    },
    tailoredSummaryRewrite: { type: "string" },
    interviewPrepQuestions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          focusArea: { type: "string" },
          coachingTip: { type: "string" },
        },
        required: ["question", "focusArea", "coachingTip"],
      },
    },
    extractedResumePreview: { type: "string" },
  },
  required: [
    "candidateSummary",
    "overallScore",
    "categoryScores",
    "atsChecklist",
    "keywordAnalysis",
    "bulletImprovements",
    "sectionFeedback",
    "tailoredSummaryRewrite",
    "interviewPrepQuestions",
    "extractedResumePreview",
  ],
};

const bulletRewriteSchema = {
  type: "object",
  properties: {
    diagnosis: { type: "string" },
    options: {
      type: "array",
      items: {
        type: "object",
        properties: {
          angle: { type: "string" },
          rewritten: { type: "string" },
          whyItWorks: { type: "string" },
        },
        required: ["angle", "rewritten", "whyItWorks"],
      },
    },
  },
  required: ["diagnosis", "options"],
};

const coverPitchSchema = {
  type: "object",
  properties: {
    subjectLine: { type: "string" },
    coverLetter: { type: "string" },
    recruiterInMail: { type: "string" },
    keySellingPoints: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: ["subjectLine", "coverLetter", "recruiterInMail", "keySellingPoints"],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const {
        resumeText,
        fileBase64,
        mimeType,
        fileName,
        jobDescription,
        targetRole,
        experienceLevel,
      } = req.body ?? {};

      const cleanTargetRole =
        typeof targetRole === "string" && targetRole.trim()
          ? targetRole.trim()
          : "Target Industry Role";
      const cleanLevel =
        typeof experienceLevel === "string" && experienceLevel.trim()
          ? experienceLevel.trim()
          : "Mid to Senior Level";
      const cleanJD = typeof jobDescription === "string" ? jobDescription.trim() : "";

      let resolvedText = typeof resumeText === "string" ? resumeText.trim() : "";
      let pdfDocumentPart: { type: "document"; mime_type: "application/pdf"; data: string } | null =
        null;

      if (typeof fileBase64 === "string" && fileBase64.trim()) {
        const safeMime = typeof mimeType === "string" ? mimeType.toLowerCase() : "";
        const safeName = typeof fileName === "string" ? fileName.toLowerCase() : "";

        if (safeMime === "application/pdf" || safeName.endsWith(".pdf")) {
          pdfDocumentPart = {
            type: "document",
            mime_type: "application/pdf",
            data: fileBase64,
          };
        } else if (
          safeMime ===
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
          safeName.endsWith(".docx")
        ) {
          const buffer = Buffer.from(fileBase64, "base64");
          const extracted = await mammoth.extractRawText({ buffer });
          resolvedText = extracted.value.trim();
        } else {
          resolvedText = Buffer.from(fileBase64, "base64").toString("utf-8").trim();
        }
      }

      if (!pdfDocumentPart && resolvedText.length < 40) {
        res.status(400).json({
          error:
            "Please upload a valid PDF/DOCX/TXT resume or paste at least a few lines of resume content.",
        });
        return;
      }

      const ai = getGeminiClient();

      const systemInstruction = `You are a Principal Technical Recruiter, ATS Systems Architect, and Executive Career Coach.
Evaluate the provided resume strictly, accurately, and constructively against the target role (${cleanTargetRole}), experience level (${cleanLevel}), and job description (if provided).

Scoring & Grounding Rules:
1. All scores (0-100) must be realistic and strictly evidence-based. Do not inflate scores: a strong tailored resume scores 80-92; an average un-tailored resume scores 55-72; a weak or sparse resume scores below 55.
2. Quote REAL bullet points from the candidate's resume in bulletImprovements.original whenever improving bullets. Never fabricate achievements or fake percentages as factual claims—when metrics are missing from the original bullet, insert clear bracketed placeholders like [X%] or [$Y] in improved bullets so the candidate knows what metric to supply.
3. For atsChecklist, provide 6 concrete checks covering contact completeness, section structure, measurable impact density, action verb strength, keyword coverage, and length/scannability.
4. For keywordAnalysis, if a job description is provided, extract keywords directly from it; if no job description is provided, benchmark against industry-standard core competencies for "${cleanTargetRole}" at "${cleanLevel}".
5. For bulletImprovements, provide 4-6 high-leverage rewrites using the Google XYZ or STAR impact structure.
6. For sectionFeedback, evaluate the key resume sections (Summary, Experience, Skills, Education, Projects/Certifications as applicable).
7. For extractedResumePreview, return a clean plain-text transcription of the resume (max 4000 chars) if it came from a document, or the cleaned resume text.`;

      const promptContext = [
        `Target Role: ${cleanTargetRole}`,
        `Experience Level: ${cleanLevel}`,
        cleanJD
          ? `Target Job Description:\n"""\n${cleanJD}\n"""`
          : `No specific job description was provided. Evaluate against industry standards for ${cleanTargetRole} (${cleanLevel}).`,
        pdfDocumentPart
          ? "The candidate's resume is attached as a PDF document. Inspect both its content and visual layout structure."
          : `Candidate Resume Text:\n"""\n${resolvedText}\n"""`,
      ].join("\n\n");

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: MODEL_NAME,
          system_instruction: systemInstruction,
          input: pdfDocumentPart
            ? [pdfDocumentPart, { type: "text", text: promptContext }]
            : promptContext,
          generation_config: { thinking_level: "medium" },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: analysisResponseSchema,
          },
          store: false,
        })
      );

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        throw new Error("Model returned an empty analysis response.");
      }

      const parsed = JSON.parse(rawOutput);
      if (!parsed.extractedResumePreview && resolvedText) {
        parsed.extractedResumePreview = resolvedText.slice(0, 4000);
      }

      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/rewrite-bullet", async (req, res) => {
    try {
      const { bullet, targetRole, focus, jobDescription } = req.body ?? {};

      if (typeof bullet !== "string" || bullet.trim().length < 8) {
        res.status(400).json({
          error: "Please enter a resume bullet point of at least 8 characters to rewrite.",
        });
        return;
      }

      const ai = getGeminiClient();
      const focusLabelMap: Record<string, string> = {
        impact_metrics: "Quantifiable Business Impact & XYZ Formula",
        leadership_ownership: "Cross-Functional Leadership, Ownership & Scope",
        technical_depth: "Architecture, Engineering Rigor & System Scale",
        concise_ats: "Crisp ATS Keyword Density & Executive Brevity",
      };
      const focusDescription =
        focusLabelMap[String(focus)] || focusLabelMap.impact_metrics;

      const systemInstruction = `You are an elite executive resume writer. Diagnose why the candidate's bullet point is weak or average, then write 3 distinct, high-impact alternatives tailored to "${focusDescription}".
Keep every rewrite truthful to the original scope. Where numbers/metrics are missing, use clear bracketed placeholders like [X%] or [N users] rather than inventing fake statistics.`;

      const prompt = [
        `Original Bullet: "${bullet.trim()}"`,
        targetRole ? `Target Role: ${String(targetRole).trim()}` : "",
        jobDescription
          ? `Job Description Context:\n${String(jobDescription).trim().slice(0, 2000)}`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: MODEL_NAME,
          system_instruction: systemInstruction,
          input: prompt,
          generation_config: { thinking_level: "low" },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: bulletRewriteSchema,
          },
          store: false,
        })
      );

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        throw new Error("Model returned an empty bullet rewrite response.");
      }

      res.json(JSON.parse(rawOutput));
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/cover-pitch", async (req, res) => {
    try {
      const { resumeText, jobDescription, targetRole, companyName, tone } = req.body ?? {};

      if (typeof resumeText !== "string" || resumeText.trim().length < 40) {
        res.status(400).json({
          error:
            "Resume content is required to generate a grounded cover letter and recruiter pitch.",
        });
        return;
      }

      const ai = getGeminiClient();
      const toneMap: Record<string, string> = {
        direct_executive: "Direct, confident, outcome-focused executive tone with zero fluff",
        warm_collaborative: "Warm, articulate, collaborative builder tone",
        technical_specialist: "Sharp, engineering-grounded specialist tone highlighting systems & craft",
      };
      const chosenTone = toneMap[String(tone)] || toneMap.direct_executive;

      const systemInstruction = `You are a senior career strategist writing bespoke application materials.
Generate:
1. A crisp email subject line.
2. A concise 3-paragraph cover letter (under 260 words) connecting specific achievements from the resume to the target role/company. Avoid clichés like "I am writing to express my enthusiastic interest" or "hard-working team player".
3. A short 3-4 sentence recruiter InMail / cold outreach message (under 85 words).
4. 3 bulleted key selling points the candidate can use in screening calls.
Tone: ${chosenTone}. Only cite skills, projects, and roles actually present in the resume.`;

      const prompt = [
        `Target Role: ${typeof targetRole === "string" && targetRole.trim() ? targetRole.trim() : "Target Role"}`,
        companyName ? `Company Name: ${String(companyName).trim()}` : "",
        jobDescription
          ? `Job Description:\n${String(jobDescription).trim().slice(0, 3500)}`
          : "No job description provided; tailor cleanly to the target role.",
        `Candidate Resume:\n${resumeText.trim().slice(0, 6000)}`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: MODEL_NAME,
          system_instruction: systemInstruction,
          input: prompt,
          generation_config: { thinking_level: "low" },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: coverPitchSchema,
          },
          store: false,
        })
      );

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        throw new Error("Model returned an empty cover pitch response.");
      }

      res.json(JSON.parse(rawOutput));
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Draftline server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
