# Academy.lab · Development Awareness. Lab

**Academy.lab** (part of **Development Awareness. Lab**) is a self-paced AI learning workspace for professionals across all seven disciplines of Australia's property and built environment—scaling from complete AI beginners to digital practice leads, aligned with the mandatory March 2026 **RICS Responsible Use of AI** professional standard.

Visitors open `/` directly into the full workspace with **zero sign-in wall**. Progress, selected discipline, learner certificate display name, diagnostic results, lesson completions, scenario checks, Capstone results, Written Reliability Decision logs, and printable CPD certificates persist automatically in browser local storage (`academy_lab_state_v1`), with optional cross-device PostgreSQL Cloud Sync via an unobtrusive sign-in modal.

## Curriculum Architecture (Hub-and-Spoke)

- **5-Question Placement Diagnostic:** Routes beginners into **Module 0: AI Basics From Zero (30 min)** on the **Level 1 Beginner Pathway (4.5 hrs)**, while learners scoring 5/5 enter the **Level 2 Fast-Track (4.0 hrs)** directly into Part 1 (keeping Module 0 open in the sidebar for optional review).
- **Part 1 — Shared Industry Core & Governance Hub (60 min, 4 lessons):** Property-specific AI failure modes, confidentiality/IP redaction hygiene, reusable AI Projects & Artifacts, and RICS Written Reliability Decisions & dip-sampling.
- **Part 2 — Seven Specialist Field Tracks (135 min per track, 3 progressive labs each = 21 labs):**
  1. Town Planning & Urban Design
  2. Architecture & Interior Design
  3. Civil, Structural, MEP & ESD Engineering
  4. Quantity Surveying & Cost Estimating
  5. Acquisitions, Feasibility & Finance
  6. Construction & Site Management
  7. Marketing, Leasing & Asset Management
- **Part 3 — Cross-Discipline Handover & Practical Capstone Exam (45 min):** Consultant-to-consultant handover pack, discipline-specific "Spot 3 Planted Traps" Capstone Exam, and Written Reliability Decision unlocking the **CPD Practitioner Certificate**.
- **Part 4 — Optional Practice Champion Mastery (90 min, 3 modules):** Shared team `SKILL.md` playbooks & read-only MCP connectors, deterministic Excel/Python check scripts, and a firm-wide RAG-rated AI risk register + 20-case golden evaluation suite unlocking the **Practice Champion Badge**.

Every specialist lab includes a downloadable redacted CSV/Markdown sample artefact, a side-by-side copyable prompt comparison card, an interactive Red-Flag Audit callout, a Qualified Human Sign-Off guardrail, and a 3-question scenario check—working out of the box with zero external AI API keys required.

## Optional Cloud Sync Environment Variables (Vercel Deployment)

Academy.lab runs immediately in guest mode even without database configuration. To enable optional cross-device Cloud Sync (`POST /api/sync`, `/api/auth/*`, and private Postgres persistence), configure these under **Vercel → Project Settings → Environment Variables**:

| Variable | Required for Cloud Sync | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Optional (enables Cloud Sync) | Managed cloud PostgreSQL connection string (Neon Postgres, Vercel Postgres, or Supabase Postgres). `POSTGRES_URL` is also recognised automatically. |
| `AUTH_SECRET` | Optional (enables Cloud Sync) | Random 32+ character server-only secret used to sign learner session cookies (`openssl rand -hex 32`). |
| `NEXT_PUBLIC_APP_URL` | Optional | Deployed Vercel URL. All internal navigation uses relative links. |

Tables in [`sql/schema.sql`](sql/schema.sql) are created idempotently on first database connection and can also be applied manually via `psql` or your database SQL editor.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
```
