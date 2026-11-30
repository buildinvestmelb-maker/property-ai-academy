# Property AI Academy — Rules for AI Agents

You are building and maintaining **Property AI Academy**, a self-paced, cloud-hosted web learning platform that upskills professionals across all seven disciplines of the property development industry—from complete AI beginners to experienced digital practice leads. The platform follows a bite-sized, workplace-first format aligned with the mandatory March 2026 RICS Responsible Use of AI professional standard.

Every rule in this file is non-negotiable. Never weaken, skip, or bypass any rule below in any future turn.

---

## 1. Non-Negotiable Business Rules

1. **Single-Execution Idempotency (No Double Actions):**
   - Rapidly clicking **Submit Placement Diagnostic**, **Submit Quiz**, **Mark Lesson Complete**, **Save Reliability Log**, **Submit Capstone Exam**, or **Issue Certificate**—or refreshing the browser mid-request—must execute the action **strictly once**.
   - Never create duplicate lesson completions, duplicate diagnostic results, duplicate quiz attempts, duplicate Written Reliability Decision entries, or duplicate CPD certificates.
   - Always disable submit buttons while a request is in flight, generate a per-action idempotency key on the client, and enforce database-level uniqueness and idempotency checks on the server.

2. **Strict Per-User Data Isolation:**
   - Every learner's account profile, selected discipline, placement diagnostic score, lesson progress, quiz answers, capstone submission, Written Reliability Decision logs, and CPD certificates belong strictly to their signed-in account.
   - Visiting, tampering with, or guessing another learner's profile, log ID, or certificate URL must **never** view, search, edit, or delete another person's private records.
   - Every server endpoint and page loader must verify the signed-in session server-side, derive the active user strictly from the verified session (never from a user-supplied ID in the request body or URL), and filter every database query by the authenticated user's account ID.

3. **Persistent Cloud Storage Only:**
   - Save all learner accounts, placement results, completed lessons, quiz answers, capstone results, Written Reliability Decision logs, and issued CPD certificates in a **real managed cloud PostgreSQL database**.
   - Never rely on browser-only storage (`localStorage` / `sessionStorage`) or ephemeral server memory arrays as the source of truth, so learner records reliably survive hard refreshes, browser restarts, and switching between desktop and mobile devices.

4. **Polite, Plain-English Input Validation:**
   - Validate all user inputs on both the browser and the server before saving (sign-up, sign-in, profile settings, quizzes, placement diagnostic, capstone exam, and Written Reliability Decision logs).
   - Reject blank, whitespace-only, negative, overly long, or malformed inputs with calm, polite, plain-English inline messages right next to the relevant field.
   - Never crash the screen, render raw technical stack traces, or display cryptic database errors to learners.

5. **Graceful External-Service Error Recovery:**
   - If a database write or network request fails or times out, display a calm, plain-English status message with a clear **Retry** action.
   - Preserve all of the learner's typed form text and selected quiz/diagnostic/capstone answers on screen—never wipe their work or save half-finished or corrupted records.

---

## 2. Built-Environment Professional Guardrails

6. **Mandatory Qualified Human Sign-Off Notice:**
   - Every specialist track lab and every copyable prompt template card must prominently display a clear notice reminding learners that **statutory planning timeframes, structural engineering math, $/sqm construction pricing, and formal API valuations require qualified human sign-off** (and AI outputs are working drafts, never formal professional advice or statutory certifications).

7. **Mandatory Confidentiality & Redaction Hygiene Notice:**
   - Every free-text input in the application—especially the **Written Reliability Decision** log and any reflection/capstone notes—must prominently remind learners **not to paste unredacted client personal data, off-market acquisition bids, unlodged architectural schemes, or confidential subcontractor tender pricing**.

8. **Zero External AI API Key Requirement:**
   - All lessons, placement diagnostics, downloadable redacted CSV/Markdown sample packs, side-by-side copyable prompt cards, Red-Flag Audit callouts, scenario quizzes, discipline-specific capstone exams, Written Reliability Logs, and printable CPD certificates must work completely out of the box **without requiring learners to enter any external AI API key**.

---

## 3. Curriculum Completeness & Quality Rules

9. **Zero Placeholders or Stubbed Content:**
   - Ship complete, realistic property-industry lesson copy, downloadable redacted CSV/Markdown sample artefacts, side-by-side "Weak One-Liner vs. Structured Role Project Prompt" copy cards, Red-Flag Audit callouts, and 3-question scenario checks with plain-English explanations across **every single module and all seven specialist tracks**.
   - Never leave "Coming Soon", "TODO", "Lorem Ipsum", empty downloads, or stubbed tracks anywhere in the application.

10. **Full Adaptive Hub-and-Spoke Curriculum Structure:**
    - **5-Question Welcome Diagnostic:** Routes newcomers into Module 0 (Level 1 Beginner · 4.5 hrs) while allowing learners who pass all 5 questions to unlock the Level 2 Fast-Track (4.0 hrs) directly into Part 1, keeping Module 0 accessible in the sidebar for optional review.
    - **Module 0 — AI Basics From Zero (30 min, 4 lessons)**
    - **Part 1 — Shared Industry Core & Governance Hub (60 min, 4 lessons)**
    - **Part 2 — Seven Specialist Field Tracks (135 min per track, 3 progressive 45-min labs each = 21 labs total):**
      1. Town Planning & Urban Design
      2. Architecture & Interior Design
      3. Civil, Structural, MEP & ESD Engineering
      4. Quantity Surveying & Cost Estimating
      5. Acquisitions, Feasibility & Finance
      6. Construction & Site Management
      7. Marketing, Leasing & Asset Management
    - **Part 3 — Cross-Discipline Handover & Practical Capstone Exam (45 min):** Consultant-to-consultant handover lesson, discipline-matched "Spot 3 Planted Traps" Capstone Exam, and Written Reliability Decision form unlocking the **CPD Practitioner Certificate**.
    - **Part 4 — Optional Practice Champion Mastery Track (90 min, 3 modules):** Shared team `SKILL.md` playbooks & read-only Enterprise Search/MCP connectors, deterministic Excel/VBA/Python/BIM check scripts, and firm-wide RAG-rated AI risk register & 20-case golden evaluation suite—unlocking the **Practice Champion Badge** (5.5–6.0 hrs total).

---

## 4. Cloud Hosting, Security & Engineering Rules

11. **Secrets in Environment Variables Only:**
    - Store all database URLs, authentication secrets, and server keys strictly in environment variables (`.env.local` locally—never committed to Git—and Vercel Environment Variables in production).
    - Never hardcode secrets in source files or expose server-only environment variables (`DATABASE_URL`, `AUTH_SECRET`, etc.) to browser bundles.

12. **Keep All Quality & Security Gates Active:**
    - Keep TypeScript strict checking (`strict: true`), ESLint, and Next.js production build verification fully enabled at all times.
    - Never disable build checks (`ignoreBuildErrors`, `ignoreDuringBuilds`), remove authentication/ownership checks, or weaken validation to silence errors.

13. **Cloud-Ready Links & Mobile-First Usability:**
    - Use relative routes or environment-configured base URLs with **zero hardcoded `localhost` URLs** anywhere in source code, rendered pages, or API routes.
    - Verify that every screen—including the discipline-switched sidebar, comparison tables, side-by-side prompt copy cards, Red-Flag Audit callouts, quizzes, Written Reliability Log, and printable CPD certificates—reads cleanly on both desktop monitors (`1440px`) and mobile phones on site (`390px`).

---

## 5. Explicit Version-1 Out-of-Scope Boundaries

Do not add the following to Version 1:
- **No payment processing, subscriptions, or paywalls:** Enrollment stays free and frictionless for initial industry rollout.
- **No video hosting or live webinar scheduling:** All lessons are delivered as crisp interactive reading, structured diagrams, downloadable redacted CSV/Markdown sample packs, copyable prompt cards, and scenario checks.
- **No live AI chat proxy or automated valuation/engineering calculators:** Learners copy structured Project prompts into their own approved workplace AI assistant, keeping hosting costs predictable and avoiding professional-liability overreach.
