import Link from "next/link";
import { ArrowRight, Award, BookOpenCheck, CheckCircle2, Compass, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/db";
import { DISCIPLINES } from "@/data/disciplines";
import { AuthWelcomeForm } from "@/components/AuthWelcomeForm";
import { HumanSignOffNotice } from "@/components/GuardrailBanners";

export const dynamic = "force-dynamic";

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; mode?: string }>;
}) {
  const params = await searchParams;
  let signedInUser: Awaited<ReturnType<typeof getCurrentUser>> = null;
  let dbNotice: string | null = null;

  try {
    signedInUser = await getCurrentUser();
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      dbNotice = error.message;
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f6f1] text-[#181715]">
      {/* Top Bar */}
      <header className="border-b border-[#e3ddd2] bg-[#f8f6f1]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#181715] font-mono text-xs font-bold tracking-tight text-[#f8f6f1]">
              PA
            </span>
            <div className="leading-tight">
              <span className="block font-display text-lg font-semibold text-[#181715]">
                Property AI Academy
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#746e64]">
                Built-Environment AI Learning · RICS 2026 Aligned
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {signedInUser ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#181715] px-4 py-2 text-xs font-semibold text-[#f8f6f1] transition hover:bg-[#b84a27]"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <a
                href="#enrol-card"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#cfc7b8] bg-white px-3.5 py-2 text-xs font-semibold text-[#181715] transition hover:border-[#b84a27] hover:text-[#b84a27]"
              >
                <span>Sign In / Enrol Free</span>
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {dbNotice ? (
          <div
            role="status"
            className="mb-6 rounded-lg border border-[#e6cba0] bg-[#fdf6e9] px-4 py-3 text-xs text-[#5c3305]"
          >
            {dbNotice}
          </div>
        ) : null}

        {/* Hero Split */}
        <section className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#b84a27]">
              Self-Paced · Seven Built-Environment Disciplines · Zero API Key Needed
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.12] text-[#181715] sm:text-5xl">
              Practical AI mastery for every discipline in property development.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4e4a43]">
              Built on an adaptive hub-and-spoke curriculum aligned with the mandatory March 2026{" "}
              <strong className="font-semibold text-[#181715]">
                RICS Responsible Use of AI
              </strong>{" "}
              professional standard. Move smoothly from first-time AI basics to specialist
              workflows, redacted industry sample packs, Written Reliability Decisions, and CPD
              certification.
            </p>

            {/* Three Pathways Strip */}
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#e3ddd2] bg-white p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
                  Level 1 · Beginner
                </p>
                <p className="mt-1 font-display text-lg font-semibold tabular-nums text-[#181715]">
                  4.5 hours
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                  Starts with Module 0: AI Basics From Zero (30 min), then Parts 1–3.
                </p>
              </div>
              <div className="rounded-lg border border-[#e3ddd2] bg-white p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1e6b47]">
                  Level 2 · Fast-Track
                </p>
                <p className="mt-1 font-display text-lg font-semibold tabular-nums text-[#181715]">
                  4.0 hours
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                  Pass the 5-question diagnostic to jump straight into Part 1 Core &amp; your field.
                </p>
              </div>
              <div className="rounded-lg border border-[#e3ddd2] bg-white p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#181715]">
                  Level 3 · Champion
                </p>
                <p className="mt-1 font-display text-lg font-semibold tabular-nums text-[#181715]">
                  5.5–6.0 hours
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                  Adds Part 4 team playbooks (<code className="font-mono">SKILL.md</code>), check
                  scripts &amp; 20-case golden evals.
                </p>
              </div>
            </div>

            {/* Key Value Guarantees */}
            <ul className="mt-6 grid gap-2.5 text-sm text-[#3a3630] sm:grid-cols-2">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1e6b47]" />
                <span>21 progressive specialist labs across all 7 disciplines</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1e6b47]" />
                <span>Downloadable redacted CSV &amp; Markdown sample packs</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1e6b47]" />
                <span>Copyable Role Project Prompts &amp; Red-Flag Audits</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1e6b47]" />
                <span>Private cloud progress, RICS logs &amp; printable CPD cert</span>
              </li>
            </ul>

            <div className="mt-6">
              <HumanSignOffNotice compact />
            </div>
          </div>

          {/* Right Column: Enrol / Sign-In Card */}
          <div id="enrol-card" className="lg:col-span-5">
            {signedInUser ? (
              <div className="rounded-xl border border-[#ddd6c8] bg-white p-6 shadow-sm">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1e6b47]">
                  Signed In · Cloud Sync Active
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#181715]">
                  Welcome back, {signedInUser.fullName}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#504c45]">
                  Your progress, Written Reliability Decision logs, and CPD certificates are
                  securely synced to your personal account.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <Link
                    href={
                      signedInUser.pathwayLevel === "unplaced"
                        ? "/diagnostic"
                        : "/dashboard"
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#b84a27] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#97391b]"
                  >
                    <span>
                      {signedInUser.pathwayLevel === "unplaced"
                        ? "Take 5-Question Placement Diagnostic"
                        : "Continue to Learner Dashboard"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/toolkit"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-4 py-2.5 text-sm font-semibold text-[#181715] transition hover:border-[#181715]"
                  >
                    <span>Open Personal AI Toolkit &amp; CPD Certificates</span>
                  </Link>
                </div>
              </div>
            ) : (
              <AuthWelcomeForm
                initialMode={params.mode === "login" ? "login" : "register"}
                nextPath={params.next}
              />
            )}
          </div>
        </section>

        {/* Adaptive Hub-and-Spoke Curriculum Map */}
        <section className="mt-16 border-t border-[#e3ddd2] pt-12">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#b84a27]">
              How the Curriculum Adapts to You
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#181715]">
              One shared governance standard. Seven specialist field tracks.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#504c45]">
              Switch your active discipline anytime inside the sidebar to explore adjacent
              professions—every lab works out of the box with crisp reading, redacted CSV/Markdown
              downloads, prompt cards, and scenario checks.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
              <Compass className="h-5 w-5 text-[#b84a27]" />
              <p className="mt-3 font-mono text-[11px] font-semibold uppercase text-[#746e64]">
                Step 1 · 5 min + Optional 30 min
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#181715]">
                Diagnostic &amp; Module 0
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#504c45]">
                5-question placement check routes beginners into AI Basics From Zero and fast-tracks
                regular AI users straight into Part 1.
              </p>
            </div>
            <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
              <ShieldCheck className="h-5 w-5 text-[#b84a27]" />
              <p className="mt-3 font-mono text-[11px] font-semibold uppercase text-[#746e64]">
                Step 2 · 60 min Core
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#181715]">
                Part 1 · Industry Governance
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#504c45]">
                Property failure modes, redaction hygiene, reusable AI Projects, and RICS Written
                Reliability Decisions with dip-sampling.
              </p>
            </div>
            <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
              <BookOpenCheck className="h-5 w-5 text-[#b84a27]" />
              <p className="mt-3 font-mono text-[11px] font-semibold uppercase text-[#746e64]">
                Step 3 · 135 min Per Field
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#181715]">
                Part 2 · 7 Specialist Tracks
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#504c45]">
                Three progressive 45-minute labs per field ramping from Foundational Extraction to
                Cross-Checking to Advanced Workflow Builds.
              </p>
            </div>
            <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
              <Award className="h-5 w-5 text-[#b84a27]" />
              <p className="mt-3 font-mono text-[11px] font-semibold uppercase text-[#746e64]">
                Step 4 · 45 min + Optional 90 min
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#181715]">
                Capstone, CPD &amp; Part 4
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#504c45]">
                Spot 3 Planted Traps Capstone Exam + Reliability Log unlocks your CPD Practitioner
                Certificate; Part 4 unlocks Practice Champion.
              </p>
            </div>
          </div>

          {/* All 7 Specialist Tracks Grid */}
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {DISCIPLINES.map((track) => (
              <article
                key={track.slug}
                className="flex flex-col justify-between rounded-xl border border-[#e3ddd2] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#b84a27]">
                      {track.code}
                    </span>
                    <span className="font-mono text-[11px] text-[#746e64]">
                      3 Labs · 135 min
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#181715]">
                    {track.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#504c45]">{track.summary}</p>
                </div>
                <p className="mt-4 border-t border-[#efeae0] pt-3 font-mono text-[11px] text-[#666056]">
                  {track.progressionLine}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e3ddd2] bg-[#f3efe6] py-8 text-xs text-[#666056]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium text-[#181715]">
            Property AI Academy — Free Rollout · Aligned with March 2026 RICS Responsible Use of AI
          </p>
          <p>
            Educational &amp; workflow guidance only — statutory, structural, cost &amp; API
            valuation work requires qualified human sign-off.
          </p>
        </div>
      </footer>
    </div>
  );
}
