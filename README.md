# Property AI Academy

**Property AI Academy** is a cloud-hosted, self-paced web learning platform that upskills professionals across all seven disciplines of the Australian property development industry—scaling smoothly from complete AI beginners to digital practice leads, aligned with the mandatory March 2026 **RICS Responsible Use of AI** professional standard.

## Curriculum Architecture (Hub-and-Spoke)

- **5-Question Welcome Placement Diagnostic:** Routes beginners into **Module 0: AI Basics From Zero (30 min)** on the **Level 1 Beginner Pathway (4.5 hrs)**, while learners scoring 5/5 unlock the **Level 2 Fast-Track (4.0 hrs)** directly into Part 1 (keeping Module 0 unlocked in the sidebar for optional review).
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

Every specialist lab includes a downloadable redacted CSV/Markdown sample artefact, a side-by-side copyable prompt comparison card, an interactive Red-Flag Audit callout, a Qualified Human Sign-Off guardrail, and a 3-question scenario check—working 100% out of the box with zero external AI API keys required.

## Required Environment Variables (Vercel Deployment)

Set these under **Vercel → Project Settings → Environment Variables**:

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | **Required** | Managed cloud PostgreSQL connection string (Neon Postgres, Vercel Postgres, or Supabase Postgres). `POSTGRES_URL` is also recognised automatically. |
| `AUTH_SECRET` | **Required** | Random 32+ character server-only secret used to sign learner session cookies (`openssl rand -hex 32`). |
| `NEXT_PUBLIC_APP_URL` | Optional | Your deployed Vercel URL (for example `https://property-ai-academy.vercel.app`). All internal navigation uses relative links. |

Tables in [`sql/schema.sql`](sql/schema.sql) are created idempotently on first database connection and can also be applied manually via `psql` or your database SQL editor.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
```
