import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FolderKanban,
  ShieldCheck,
} from "lucide-react";
import { loadProtectedPage } from "@/lib/page-auth";
import { getDisciplineInfo } from "@/data/disciplines";
import { MODULE_0_LESSONS, PART_1_LESSONS } from "@/data/core-curriculum";
import { getLabsForDiscipline } from "@/data/curriculum";
import { PART_3_HANDOVER_LESSON, PART_4_LESSONS } from "@/data/part3-and-part4";
import { AppShell } from "@/components/AppShell";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Learner Dashboard",
};

export default async function DashboardPage() {
  const loaded = await loadProtectedPage("/dashboard");

  if (!loaded.ok) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-14">
        <ServiceRetryBanner message={loaded.outageMessage} />
      </main>
    );
  }

  const { summary } = loaded;
  const activeDiscipline = getDisciplineInfo(summary.user.primaryDiscipline);
  const completedSet = new Set(summary.completedLessonSlugs);
  const activeLabs = getLabsForDiscipline(summary.user.primaryDiscipline);
  const fastTracked = summary.diagnostic?.recommendedPathway === "level_2";
  const capstonePassed = Boolean(summary.capstones[summary.user.primaryDiscipline]?.passed);

  return (
    <AppShell summary={summary}>
      <div className="space-y-7">
        {/* Top Pathway & Next Step Banner */}
        <section className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
                {summary.activePathwayLabel} · {summary.activePathwayHours}
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold text-[#181715] sm:text-3xl">
                Welcome, {summary.user.fullName}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#504c45]">
                Active specialist track:{" "}
                <strong className="font-semibold text-[#181715]">
                  {activeDiscipline.name}
                </strong>
                . Use the sidebar discipline switcher anytime to explore adjacent property fields—your
                progress across every discipline stays safely saved in the cloud.
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-2 rounded-lg border border-[#e3ddd2] bg-[#faf8f4] px-4 py-3 sm:items-end">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#666056]">
                Pathway Completion
              </span>
              <span className="font-display text-3xl font-semibold tabular-nums text-[#181715]">
                {summary.completionPercent}%
              </span>
              <div className="h-2 w-36 overflow-hidden rounded-full bg-[#e3ddd2]">
                <div
                  className="h-full rounded-full bg-[#b84a27]"
                  style={{ width: `${summary.completionPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#efeae0] pt-5">
            <Link
              href={summary.nextRecommendedHref}
              className="inline-flex items-center gap-2 rounded-md bg-[#b84a27] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#97391b]"
            >
              <span>{summary.nextRecommendedLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/toolkit"
              className="inline-flex items-center gap-2 rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-4 py-2.5 text-xs font-semibold text-[#181715] transition hover:border-[#181715]"
            >
              <FolderKanban className="h-3.5 w-3.5 text-[#b84a27]" />
              <span>Open AI Toolkit, Logs &amp; CPD ({summary.reliabilityLogsCount} logs)</span>
            </Link>
          </div>
        </section>

        {/* Badges Row */}
        <section aria-label="Earned and upcoming badges">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#666056]">
            Milestone Badges
          </h2>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {summary.earnedBadges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border p-3.5 ${
                  badge.earned
                    ? "border-[#bddbc9] bg-[#eef7f2]"
                    : "border-[#e3ddd2] bg-white opacity-85"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Award
                    className={`h-4 w-4 ${
                      badge.earned ? "text-[#1e6b47]" : "text-[#a49c8e]"
                    }`}
                  />
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase ${
                      badge.earned ? "text-[#1e6b47]" : "text-[#746e64]"
                    }`}
                  >
                    {badge.earned ? "Earned" : "Locked"}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-[#181715]">{badge.label}</p>
                <p className="mt-1 text-[11px] leading-snug text-[#504c45]">
                  {badge.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Curriculum Roadmap Cards */}
        <section className="space-y-4">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#666056]">
            Your Hub-and-Spoke Curriculum Roadmap
          </h2>

          {/* Diagnostic + Module 0 */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase text-[#b84a27]">
                  Welcome Diagnostic
                </span>
                <Compass className="h-4 w-4 text-[#b84a27]" />
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-[#181715]">
                5-Question Placement Check
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                {summary.diagnostic
                  ? `Completed with score ${summary.diagnostic.score}/5 (${
                      fastTracked ? "Level 2 Fast-Track unlocked" : "Routed to Module 0 Foundations"
                    }).`
                  : "Take the 5-question check to place into Level 1 Beginner or unlock the Level 2 Fast-Track."}
              </p>
              <Link
                href="/diagnostic"
                className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#b84a27] hover:underline"
              >
                <span>{summary.diagnostic ? "Review or retake diagnostic" : "Start diagnostic"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase text-[#666056]">
                  Module 0 · 30 min
                </span>
                <span className="font-mono text-[11px] text-[#746e64]">
                  {fastTracked
                    ? "Optional Fast-Track Review"
                    : `${MODULE_0_LESSONS.filter((l) => completedSet.has(l.slug)).length}/4 done`}
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-[#181715]">
                AI Basics From Zero
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                Context windows, everyday modes, the Four-Part Starter Prompt, and day-one safety
                habits.
              </p>
              <Link
                href={`/learn/${MODULE_0_LESSONS[0].slug}`}
                className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#181715] hover:text-[#b84a27]"
              >
                <span>Open Module 0 lessons</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Part 1 Shared Industry Core */}
          <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase text-[#b84a27]">
                  Part 1 · Mandatory Shared Core · 60 min
                </span>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-[#181715]">
                  Shared Industry Core &amp; RICS Governance Hub
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#504c45]">
                {PART_1_LESSONS.filter((l) => completedSet.has(l.slug)).length} / 4 complete
              </span>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {PART_1_LESSONS.map((lesson) => {
                const done = completedSet.has(lesson.slug);
                return (
                  <Link
                    key={lesson.slug}
                    href={`/learn/${lesson.slug}`}
                    className="flex items-start gap-2.5 rounded-lg border border-[#eae4d8] bg-[#faf8f4] p-3.5 transition hover:border-[#b84a27] hover:bg-white"
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        done ? "text-[#1e6b47]" : "text-[#c4bcb0]"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold text-[#746e64]">
                        {lesson.code} · {lesson.durationMinutes} min
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[#181715]">{lesson.title}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Part 2 Active Specialist Field Track */}
          <div className="rounded-xl border border-[#e6c2b4] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase text-[#b84a27]">
                  Part 2 · Active Specialist Track ({activeDiscipline.code}) · 135 min
                </span>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-[#181715]">
                  {activeDiscipline.name}
                </h3>
                <p className="mt-1 text-xs text-[#504c45]">{activeDiscipline.progressionLine}</p>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#b84a27]">
                {
                  activeLabs.filter(
                    (l) => completedSet.has(l.slug) && Boolean(summary.quizzes[l.slug]?.passed)
                  ).length
                }{" "}
                / 3 labs passed
              </span>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {activeLabs.map((lab) => {
                const passed =
                  completedSet.has(lab.slug) && Boolean(summary.quizzes[lab.slug]?.passed);
                return (
                  <Link
                    key={lab.slug}
                    href={`/learn/${lab.slug}`}
                    className="flex flex-col justify-between rounded-lg border border-[#e3ddd2] bg-[#faf8f4] p-4 transition hover:border-[#b84a27] hover:bg-white"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold uppercase text-[#b84a27]">
                          {lab.code} · {lab.level}
                        </span>
                        {passed ? (
                          <CheckCircle2 className="h-4 w-4 text-[#1e6b47]" />
                        ) : null}
                      </div>
                      <p className="mt-1.5 text-xs font-semibold leading-snug text-[#181715]">
                        {lab.title}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#504c45]">
                        {lab.sampleArtefact
                          ? `Includes ${lab.sampleArtefact.format} sample + copyable prompt + Red-Flag Audit + 3-Q check`
                          : lab.subtitle}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#181715]">
                      <span>{passed ? "Review lab" : "Open lab"}</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Part 3 & Part 4 */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase text-[#b84a27]">
                  Part 3 · 45 min · Unlocks CPD Practitioner
                </span>
                <ShieldCheck
                  className={`h-4 w-4 ${capstonePassed ? "text-[#1e6b47]" : "text-[#b84a27]"}`}
                />
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-[#181715]">
                Cross-Discipline Handover &amp; Capstone Exam
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                Complete consultant handover guidelines, pass the &ldquo;Spot 3 Planted
                Traps&rdquo; exam for {activeDiscipline.shortName}, and save your RICS Written
                Reliability Decision.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/learn/${PART_3_HANDOVER_LESSON.slug}`}
                  className="rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-1.5 text-xs font-semibold text-[#181715] hover:border-[#181715]"
                >
                  1. Handover Lesson
                </Link>
                <Link
                  href="/capstone"
                  className="rounded-md bg-[#181715] px-3 py-1.5 text-xs font-semibold text-[#f8f6f1] hover:bg-[#b84a27]"
                >
                  2. Capstone Exam ({capstonePassed ? "Passed" : "Take Exam"})
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-[#e3ddd2] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase text-[#666056]">
                  Part 4 · Optional · 90 min
                </span>
                <span className="font-mono text-[11px] text-[#746e64]">
                  {
                    PART_4_LESSONS.filter(
                      (l) => completedSet.has(l.slug) && Boolean(summary.quizzes[l.slug]?.passed)
                    ).length
                  }
                  /3 modules
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-[#181715]">
                Practice Champion Mastery Track
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                Author shared team <code className="font-mono">SKILL.md</code> playbooks &amp;
                read-only MCP connectors, deterministic Excel/Python check scripts, and a firm-wide
                RAG risk register + 20-case golden evaluation suite.
              </p>
              <Link
                href={`/learn/${PART_4_LESSONS[0].slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#181715] hover:text-[#b84a27]"
              >
                <span>Start Part 4 Mastery</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
