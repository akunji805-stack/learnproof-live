# LearnProof Live — Devpost Submission Copy

> **Tagline:** Don't Just Submit Answers. Prove Your Understanding Live.
> **Live App:** https://learnproof-live.vercel.app
> **Demo Video:** https://youtu.be/cKt4dI_PPLA
> **Source Code:** https://github.com/akunji805-stack/learnproof-live

## Inspiration & Real-World Problem

In 2026, generative AI can complete homework essays, economics analyses, and coding assignments in seconds. Schools, universities, and coding bootcamps face an authenticity crisis: **traditional written assignments, MCQs, and static code tests no longer prove whether a learner actually understands the underlying causal mechanism.**

Meanwhile, post-hoc "AI text detectors" generate high false-positive rates and cannot verify technical or conceptual mastery. At the same time, human teachers cannot manually run 1-on-1 oral vivas for 100+ students per cohort.

## What LearnProof Live Does

**LearnProof Live** is an **AI-Assisted, Teacher-Judged Oral & Technical Defense Platform** built across **EdTech + Communication + DevOps + Web**:

1. **Oral Defense Arena (`Communication` + `EdTech`):**
   - Instead of grading a static answer, LearnProof Live runs a **60–90 second Socratic cross-examination** (via live browser Voice Speech-to-Text or text) probing *"Why?"* and *"What if X changed?"* edge cases.
   - Includes pre-built scenarios (Economics *Price Elasticity & Total Revenue Paradox*, CS *Dynamic Programming vs. Naive Recursion*) plus a **Custom Challenge Builder** where instructors or judges can paste *any* question or code snippet to auto-generate a defense session.

2. **DevOps & Code Labs (`DevOps` + `Web` + `EdTech`):**
   - Candidates fix real broken production artifacts—hardening a vulnerable multi-stage `Dockerfile` and patching a checkout `TOCTOU` race condition + `N+1` DB query—run **Automated Lab Verification**, and then **orally defend why their fix prevents production failure**.

3. **Live Concept Dependency Graph:**
   - An interactive SVG prerequisite graph updates node-by-node in real time (`Untested` → `Probing Live` → `Verified Mastered` or `Misconception Detected`) as the candidate defends each concept.

4. **Human-in-the-Loop Teacher Radar & Judging Console:**
   - AI acts as the scalable **Co-Examiner**, while the **Teacher remains the final Judge**.
   - Teachers see a live **Cohort Misconception Heatmap**, filter **Pending Review** submissions, inspect voice/text transcripts, **override AI scores/verdicts**, add rubric remarks, **flag candidates for live re-exam**, and dispatch **1-Click Micro-Remediation Drills**.

5. **Verified Proof Passport:**
   - Upon teacher sign-off, candidates receive a shareable, JSON-exportable **Proof-of-Skill Passport** showing verified mastery, authenticity confidence, and teacher sign-off metadata.

## How We Built It

- **Frontend & Full-Stack Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Voice Communication Layer:** Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`) for zero-friction oral defense
- **AI Cross-Examination Engine:** Multi-provider JSON-structured examiner supporting **Google Gemini (`gemini-2.5-flash`)**, **OpenAI (`gpt-4o-mini`)**, and **Anthropic (`claude-3-5-haiku`)**, paired with a deterministic **Smart Socratic Demo Engine** fallback so every workflow works reliably even without external keys
- **DevOps Lab Verification Engine:** Server-side pattern & anti-pattern static validator (`/api/lab-check`)
- **Persistence & Deployment:** File-backed cohort datastore with serverless `/tmp` fallback, multi-stage non-root `Dockerfile`, and Vercel production hosting

## Business Model & Monetization Strategy

LearnProof Live operates as a **B2B SaaS + Institutional Licensing platform**:

| Segment | Pricing Model | Value Proposition |
| :--- | :--- | :--- |
| **Coding Bootcamps & EdTech Academies** | **$6 / active learner / month** | Automated technical viva + DevOps lab defense before graduation |
| **Universities & High Schools** | **$2,500–$12,000 / year Institutional License** | Scalable 1-on-1 oral defense with Teacher Judging & LMS-ready export |
| **Tech Recruiters & Hiring Teams (VisionTech / Startups)** | **$19 / verified candidate assessment** | Fraud-proof Proof-of-Skill Passports verifying real debugging reasoning |
| **Individual Learners** | **Freemium ($0 basic / $9/mo Pro)** | Unlimited practice defenses & misconception diagnostics |

**Unit Economics:** At ~3 Socratic turns per defense (< 2,500 tokens via Gemini Flash / GPT-4o-mini), AI inference cost is **< $0.002 per defense**—yielding **> 95% gross margin** on SaaS tiers.

## Market Potential & Scalability

- **Global Online Education & Assessment Market:** Hundreds of millions of K-12, university, and bootcamp learners shifting to AI-resilient oral/authentic assessment.
- **Beachhead Market (Vietnam & South/Southeast Asia):** Universities, English/STEM academies, and IT outsourcing/bootcamp cohorts (Ho Chi Minh City, Hanoi, Dhaka) needing verifiable engineering & analytical readiness.
- **Scalability:** Stateless Next.js serverless API routes + pluggable LLM routing allow horizontal scaling from one classroom to multi-institution cohorts.

## Challenges We Solved

- Designing a strict Socratic prompt & deterministic fallback so the examiner **never gives away answers** and catches classic misconceptions (e.g., *demand curve shift vs. movement along curve*, or `RUN rm .env` leaving secrets in Docker layers).
- Balancing AI automation with institutional trust by building a **Teacher Judging & Score Override** workflow rather than black-box AI grading.

## What's Next

- Native **Agora RTC** low-latency audio rooms for live multi-participant teacher + student + AI oral panels
- LTI 1.3 / Canvas / Google Classroom & GitHub Classroom webhooks
- Real isolated sandbox container execution (`docker` / microVM) for live runtime DevOps lab grading

## Third-Party Tools, Libraries & Resources Acknowledged

- **Next.js & React** (Vercel / Meta) — Full-stack App Router framework and UI library
- **Tailwind CSS** — Utility-first styling framework
- **Lucide React** — Open-source icon library
- **clsx & tailwind-merge** — Class composition utilities
- **Web Speech API** (MDN / Browser standard) — Speech recognition and speech synthesis
- **Google Gemini API, OpenAI API, Anthropic Messages API** — Optional external LLM providers
- **Vercel** — Cloud hosting and deployment platform
