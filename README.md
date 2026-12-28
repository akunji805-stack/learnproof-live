# LearnProof Live

**Verify real causal understanding—not AI copy-paste.**

Built for **Agora Edtech Sprint (HCM)** covering **EdTech + Communication + DevOps + Web**.

- **Live Demo:** https://learnproof-live.vercel.app
- **Demo Video (YouTube):** https://youtu.be/cKt4dI_PPLA
- **Submission & Pitch Assets:** [Devpost Copy](docs/DEVPOST_SUBMISSION.md) · [Interactive Pitch Deck](docs/PITCH_DECK.html) · [Demo Video Script](docs/DEMO_VIDEO_SCRIPT.md)

## Why LearnProof Live?

In the era of generative AI, homework submissions and multiple-choice quizzes no longer prove that a student actually understands the material. **LearnProof Live** replaces passive answer checking with a **live 60–90 second AI Oral & Technical Defense** paired with a **real-time Concept Dependency Graph**:

1. **Oral Defense Arena (`Communication` + `EdTech`)**
   - Supports **Live Voice Defense** (Web Speech API speech-to-text + optional examiner voice synthesis) and text cross-examination.
   - Probes *why* and *what-if* edge cases instead of giving away answers.
   - Detects specific misconceptions (e.g., conflating *movement along a demand curve* with a *demand curve shift*, or *Total Revenue* with *Profit*).
   - **Custom Challenge Builder:** Paste any assignment question, physics/systems problem, or code snippet to dynamically generate a 4-node Concept Dependency Graph and run live oral cross-examination on the spot.

2. **DevOps & Code Labs (`DevOps` + `Web` + `EdTech`)**
   - Hands-on broken production scenarios (hardening a vulnerable multi-stage `Dockerfile`, fixing a checkout TOCTOU race condition & N+1 DB query).
   - Runs **Automated Lab Verification** checks on the candidate's patch *and* cross-examines the candidate orally on why their architectural fix works in production.

3. **Live Concept Dependency Graph**
   - Interactive SVG prerequisite graph updating node-by-node (`Untested` → `Probing` → `Mastered` / `Misconception`) during the defense.

4. **Teacher Cohort Radar & Verified Proof Passport**
   - Live misconception heatmap across students, rote/AI-copy risk flagging, 1-click remedial drill dispatch, and exportable JSON Proof-of-Skill Passports.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **AI Examiner Engine:** Multi-provider adapter supporting **Google Gemini (`gemini-2.5-flash`)**, **OpenAI (`gpt-4o-mini`)**, and **Anthropic (`claude-3-5-haiku`)**, plus a built-in **Smart Socratic Demo Engine** fallback so the full platform works immediately out of the box without API keys.
- **Voice Interface:** Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`)
- **Persistence:** Server-side JSON cohort store (`data/learnproof-db.json` locally, `/tmp/learnproof-db.json` fallback on read-only serverless runtimes)
- **Standalone Mode:** Zero-server `index.html` included for instant local browser preview (`file://`)

## Getting Started

### Local Development (Next.js App)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To enable live LLM cross-examination, copy `.env.example` to `.env.local` and set one of:
- `GEMINI_API_KEY`
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`

Or click **AI Engine** in the top navigation bar to configure a provider in-browser.

### Standalone Local Browser Mode

Double-click `index.html` directly in Chrome or Edge—no Node.js server required.

### Docker (Production Multi-Stage Build)

```bash
docker build -t learnproof-live .
docker run -p 3000:3000 learnproof-live
```

### Health Check

`GET /api/health` returns `{ "status": "ok", "service": "learnproof-live", ... }`.

## Third-Party Tools, Libraries & Acknowledgements

- [Next.js](https://nextjs.org/) & [React](https://react.dev/) — App Router full-stack framework and UI runtime
- [Tailwind CSS](https://tailwindcss.com/) — Utility-first styling
- [Lucide React](https://lucide.dev/) — Open-source vector icons
- [clsx](https://github.com/lukeed/clsx) & [tailwind-merge](https://github.com/dcastil/tailwind-merge) — Conditional class utilities
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) — Browser-native speech recognition and synthesis
- Optional external AI model APIs: Google Gemini API, OpenAI API, Anthropic Messages API
