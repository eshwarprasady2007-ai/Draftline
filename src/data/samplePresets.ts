export interface SamplePreset {
  id: string;
  label: string;
  targetRole: string;
  experienceLevel: string;
  resumeText: string;
  jobDescription: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "swe-fullstack",
    label: "Senior Full-Stack Engineer",
    targetRole: "Senior Full-Stack Software Engineer",
    experienceLevel: "Senior (5-8 years)",
    resumeText: `MAYA PATEL
San Francisco, CA | maya.patel@example.com | linkedin.com/in/mayapatel | github.com/mayapatel

SUMMARY
Software engineer with 6 years of experience building web applications with React, Node.js, and PostgreSQL. Passionate about clean code and user experience.

EXPERIENCE
Software Engineer II — Northstar Commerce (2022 – Present)
- Worked on the checkout team to improve page speed and fix bugs in the payment flow.
- Built new React components for the merchant analytics dashboard using TypeScript.
- Helped migrate legacy REST endpoints to GraphQL and updated unit tests.
- Collaborated with designers and product managers during sprint planning.

Software Engineer — Harbor Logistics (2020 – 2022)
- Developed internal shipment tracking tools in React and Express.
- Wrote SQL queries and maintained PostgreSQL database schemas.
- Participated in on-call rotation and resolved production incidents.

Junior Developer — Brightleaf Digital (2019 – 2020)
- Created marketing landing pages using HTML, CSS, JavaScript, and React.
- Fixed UI bugs reported by QA engineers.

EDUCATION
B.S. in Computer Science, University of California, Davis (2019)

SKILLS
JavaScript, TypeScript, React, Node.js, Express, PostgreSQL, HTML, CSS, Git, Docker`,
    jobDescription: `Senior Full-Stack Software Engineer — LatticeFlow
We are looking for a Senior Full-Stack Engineer to lead architecture and delivery across our core customer workflow platform.

Responsibilities:
- Architect and ship high-throughput TypeScript/React frontends and Node.js/Go microservices.
- Optimize PostgreSQL query performance, caching (Redis), and CI/CD observability (OpenTelemetry, Datadog).
- Partner closely with Product and Design to drive measurable conversion, latency, and reliability improvements.
- Mentor mid-level engineers through design docs, code reviews, and technical RFCs.

Requirements:
- 5+ years of production full-stack experience with TypeScript, React, and Node.js.
- Proven track record of improving web performance (Core Web Vitals), API latency, or system reliability with quantifiable metrics.
- Experience with AWS (ECS/Lambda), Docker, Kubernetes, GraphQL or gRPC, and automated testing (Playwright, Vitest/Jest).`,
  },
  {
    id: "pm-growth",
    label: "Product Manager, Growth",
    targetRole: "Senior Product Manager, Growth",
    experienceLevel: "Mid-Senior (4-6 years)",
    resumeText: `DANIEL CHEN
New York, NY | daniel.chen@example.com | linkedin.com/in/danielchenpm

EXPERIENCE
Product Manager — ClearLedger FinTech (2022 – Present)
- Owned onboarding and activation flows for SMB customers.
- Worked with engineering and design to launch a new self-serve pricing page.
- Conducted user interviews and analyzed funnel data in Amplitude.
- Managed the product roadmap and prioritized Jira tickets for two squads.

Associate Product Manager — Verve Media (2020 – 2022)
- Assisted senior PMs with mobile app feature launches and A/B experiments.
- Wrote PRDs and coordinated QA releases across iOS and Android teams.
- Presented weekly engagement metrics to leadership.

Business Analyst — Horizon Consulting (2019 – 2020)
- Built Excel financial models and PowerPoint decks for retail clients.
- Analyzed customer churn cohorts using SQL.

EDUCATION
B.A. in Economics, New York University (2019)

SKILLS
Product Strategy, Roadmapping, SQL, Amplitude, Figma, Jira, A/B Testing, User Research`,
    jobDescription: `Senior Product Manager, Growth — StrideCloud
Join our Growth Product group to accelerate self-serve acquisition, activation, and expansion revenue.

What you will do:
- Own end-to-end experimentation across signup, trial-to-paid conversion, and PLG expansion loops.
- Define north-star KPIs, run statistically rigorous A/B tests, and partner with Data Science on cohort retention modeling.
- Drive pricing & packaging iterations in collaboration with Finance, Marketing, and Engineering.
- Ship high-velocity product experiments measured by ARR lift, activation rate, and payback period.

Qualifications:
- 4+ years of B2B SaaS or PLG Product Management experience with demonstrated revenue/conversion impact.
- Deep fluency in SQL, experimentation platforms (Statsig/Optimizely), product analytics (Amplitude/Mixpanel), and lifecycle messaging.`,
  },
];
