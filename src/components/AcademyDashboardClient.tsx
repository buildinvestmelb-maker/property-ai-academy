"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cloud,
  Compass,
  FolderKanban,
  ShieldCheck,
} from "lucide-react";
import { DISCIPLINES, getDisciplineInfo } from "@/data/disciplines";
import { MODULE_0_LESSONS, PART_1_LESSONS } from "@/data/core-curriculum";
import { getLabsForDiscipline } from "@/data/curriculum";
import { PART_3_HANDOVER_LESSON, PART_4_LESSONS } from "@/data/part3-and-part4";
import { useAcademyState } from "@/components/AcademyStateProvider";
import { DrawingSheet } from "@/components/DrawingSheet";
import { HumanSignOffNotice } from "@/components/GuardrailBanners";
import type { DisciplineSlug } from "@/data/types";

export function AcademyDashboardClient() {
  const { mode, summary, setDiscipline, openAuthModal } = useAcademyState();
  const [switchingSlug, setSwitchingSlug] = useState<DisciplineSlug | null>(null);
  const [switchError, setSwitchError] = useState<string | null>(null);

  const activeDiscipline = getDisciplineInfo(summary.user.primaryDiscipline);
  const completedSet = new Set(summary.completedLessonSlugs);
  const activeLabs = getLabsForDiscipline(summary.user.primaryDiscipline);
  const fastTracked = summary.diagnostic?.recommendedPathway === "level_2";
  const capstonePassed = Boolean(summary.capstones[summary.user.primaryDiscipline]?.passed);

  async function handleQuickSwitch(slug: DisciplineSlug) {
    if (slug === summary.user.primaryDiscipline || switchingSlug) return;
    setSwitchingSlug(slug);
    setSwitchError(null);
    try {
      const res = await setDiscipline(slug);
      if (!res.ok) {
        setSwitchError(res.error || "Could not switch discipline right now. Please try again.");
      }
    } finally {
      setSwitchingSlug(null);
    }
  }

  const displayHeading =
    mode === "authenticated" || summary.user.fullName !== "Learner"
      ? `Welcome back, ${summary.user.fullName}.`
      : "Practical AI mastery for property development.";

  return (
    <div className="space-y-8">
      {/* A-00: Hero & Pathway Status Sheet */}
      <DrawingSheet code="A-00 · Academy.lab" rightTag="RICS 2026 Aligned" ariaLabel="Academy overview">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--warn)]">
              {summary.activePathwayLabel} · {summary.activePathwayHours}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold leading-tight text-[var(--fg)] sm:text-3xl">
              {displayHeading}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-2)]">
              Self-paced AI curriculum across all seven built-environment disciplines, aligned with
              the March 2026 <strong className="font-medium text-[var(--fg)]">RICS Responsible Use of AI</strong>{" "}
              professional standard. Active track:{" "}
              <strong className="font-medium text-[var(--fg)]">{activeDiscipline.name}</strong>.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 border border-[var(--rule)] bg-[var(--surface-2)] px-4 py-3 sm:items-end">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]">
              Pathway completion
            </span>
            <span className="font-display text-3xl font-bold tabular-nums text-[var(--fg)]">
              {summary.completionPercent}%
            </span>
            <div className="h-1.5 w-36 overflow-hidden bg-[var(--rule)]">
              <div
                className="h-full bg-[var(--warn)] transition-all"
                style={{ width: `${summary.completionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Three Pathway Summary Strip */}
        <div className="mt-5 grid gap-3 border-t border-[var(--rule)] pt-5 sm:grid-cols-3">
          <div className="border border-[var(--rule)] bg-[var(--bg)] p-3.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--warn)]">
              Level 1 · Beginner
            </p>
            <p className="mt-1 font-display text-base font-bold tabular-nums text-[var(--fg)]">
              4.5 hours
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              Starts with Module 0: AI Basics From Zero (30 min), then Parts 1 to 3.
            </p>
          </div>
          <div className="border border-[var(--rule)] bg-[var(--bg)] p-3.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--ok)]">
              Level 2 · Fast-Track
            </p>
            <p className="mt-1 font-display text-base font-bold tabular-nums text-[var(--fg)]">
              4.0 hours
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              Score 5/5 on the diagnostic to enter Part 1 Shared Core immediately.
            </p>
          </div>
          <div className="border border-[var(--rule)] bg-[var(--bg)] p-3.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]">
              Level 3 · Champion
            </p>
            <p className="mt-1 font-display text-base font-bold tabular-nums text-[var(--fg)]">
              5.5–6.0 hours
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              Adds Part 4 team <code className="font-mono text-[var(--fg)]">SKILL.md</code>{" "}
              playbooks, check scripts and 20-case golden evals.
            </p>
          </div>
        </div>

        {/* Primary Actions + Storage Indicator */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={summary.nextRecommendedHref}
              className="inline-flex items-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90"
            >
              <span>{summary.nextRecommendedLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/toolkit"
              className="inline-flex items-center gap-2 border border-[var(--rule-2)] bg-[var(--bg)] px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.05em] text-[var(--fg)] transition hover:border-[var(--warn)] hover:text-[var(--warn)]"
            >
              <FolderKanban className="h-3.5 w-3.5 text-[var(--warn)]" />
              <span>AI Toolkit &amp; CPD ({summary.reliabilityLogsCount} logs)</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--fg-3)]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  mode === "authenticated" ? "bg-[var(--ok)]" : "bg-[var(--warn)]"
                }`}
                aria-hidden="true"
              />
              {mode === "authenticated"
                ? "Synced to your private cloud account"
                : "Saved locally in this browser · optional Cloud Sync available"}
            </span>
            {mode === "guest" ? (
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="inline-flex cursor-pointer items-center gap-1 border border-[var(--rule-2)] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--fg)] transition hover:border-[var(--warn)] hover:text-[var(--warn)]"
              >
                <Cloud className="h-3 w-3 text-[var(--warn)]" aria-hidden="true" />
                <span>Sync</span>
              </button>
            ) : null}
          </div>
        </div>
      </DrawingSheet>

      {/* A-01: Pick Specialist Field (All 7 Disciplines Accessible Immediately) */}
      <DrawingSheet
        code="A-01 · Specialist Fields"
        rightTag="7 Disciplines"
        ariaLabel="Select specialist built-environment discipline"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--fg)]">
              Choose your specialist field track.
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              Switch disciplines at any time. Part 2 labs and the Part 3 Capstone adapt immediately
              with zero login required and zero API key required.
            </p>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--fg-3)]">
            21 progressive labs
          </span>
        </div>

        {switchError ? (
          <p className="mt-3 text-xs text-[var(--danger)]">{switchError}</p>
        ) : null}

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {DISCIPLINES.map((track) => {
            const isActive = track.slug === activeDiscipline.slug;
            return (
              <button
                key={track.slug}
                type="button"
                disabled={switchingSlug !== null}
                onClick={() => void handleQuickSwitch(track.slug)}
                aria-pressed={isActive}
                className={`flex cursor-pointer flex-col justify-between border p-3.5 text-left transition disabled:opacity-60 ${
                  isActive
                    ? "border-[var(--warn)] bg-[var(--warn-tint)]"
                    : "border-[var(--rule)] bg-[var(--bg)] hover:border-[var(--rule-2)] hover:bg-[var(--surface-2)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${
                        isActive ? "text-[var(--warn)]" : "text-[var(--fg-3)]"
                      }`}
                    >
                      {track.code}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--fg-3)]">
                      {isActive ? "Active" : "3 labs · 135 min"}
                    </span>
                  </div>
                  <p className="mt-1.5 font-display text-sm font-bold text-[var(--fg)]">
                    {track.name}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--fg-2)]">
                    {track.progressionLine}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </DrawingSheet>

      {/* A-02: Milestone Badges */}
      <DrawingSheet code="A-02 · Milestones" rightTag="5 Badges" ariaLabel="Milestone badges">
        <h2 className="font-display text-lg font-bold text-[var(--fg)]">
          Competency milestones.
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {summary.earnedBadges.map((badge) => (
            <div
              key={badge.id}
              className={`border p-3.5 ${
                badge.earned
                  ? "border-[var(--ok)] bg-[var(--ok-tint)]"
                  : "border-[var(--rule)] bg-[var(--bg)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Award
                  className={`h-4 w-4 ${
                    badge.earned ? "text-[var(--ok)]" : "text-[var(--fg-3)]"
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-[0.05em] ${
                    badge.earned ? "text-[var(--ok)]" : "text-[var(--fg-3)]"
                  }`}
                >
                  {badge.earned ? "Earned" : "Locked"}
                </span>
              </div>
              <p className="mt-2 text-xs font-semibold text-[var(--fg)]">{badge.label}</p>
              <p className="mt-1 text-[11px] leading-snug text-[var(--fg-2)]">
                {badge.description}
              </p>
            </div>
          ))}
        </div>
      </DrawingSheet>

      {/* A-03: Diagnostic, Module 0 & Part 1 Shared Industry Core */}
      <DrawingSheet
        code="A-03 · Core Hub"
        rightTag="Diagnostic · M0 · Part 1"
        ariaLabel="Diagnostic, Module 0, and Part 1 Shared Core"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border border-[var(--rule)] bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
                Placement check · 5 min
              </span>
              <Compass className="h-4 w-4 text-[var(--warn)]" aria-hidden="true" />
            </div>
            <h2 className="mt-1.5 font-display text-lg font-bold text-[var(--fg)]">
              5-question placement diagnostic.
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              {summary.diagnostic
                ? `Completed with score ${summary.diagnostic.score}/5 (${
                    fastTracked ? "Level 2 Fast-Track active" : "Routed to Module 0 Foundations"
                  }).`
                : "Place into Level 1 Beginner or score 5/5 for the Level 2 Fast-Track straight into Part 1."}
            </p>
            <Link
              href="/diagnostic"
              className="mt-3.5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--warn)] hover:underline"
            >
              <span>{summary.diagnostic ? "Review or retake diagnostic" : "Start diagnostic"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="border border-[var(--rule)] bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]">
                Module 0 · 30 min
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--fg-3)]">
                {fastTracked
                  ? "Optional review"
                  : `${MODULE_0_LESSONS.filter((l) => completedSet.has(l.slug)).length}/4 done`}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-lg font-bold text-[var(--fg)]">
              AI basics from zero.
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              Context windows, everyday modes, the Four-Part Starter Prompt, and day-one safety
              habits.
            </p>
            <Link
              href={`/learn/${MODULE_0_LESSONS[0].slug}`}
              className="mt-3.5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--fg)] hover:text-[var(--warn)]"
            >
              <span>Open Module 0 lessons</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Part 1 Shared Industry Core */}
        <div className="mt-5 border-t border-[var(--rule)] pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
                Part 1 · Mandatory shared core · 60 min
              </span>
              <h3 className="mt-0.5 font-display text-xl font-bold text-[var(--fg)]">
                Shared industry core and RICS governance hub.
              </h3>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--fg-2)]">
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
                  className="flex items-start gap-2.5 border border-[var(--rule)] bg-[var(--bg)] p-3.5 transition hover:border-[var(--warn)] hover:bg-[var(--surface-2)]"
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      done ? "text-[var(--ok)]" : "text-[var(--rule-2)]"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]">
                      {lesson.code} · {lesson.durationMinutes} min
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--fg)]">{lesson.title}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </DrawingSheet>

      {/* A-04: Part 2 Active Specialist Field Track */}
      <DrawingSheet
        code={`A-04 · ${activeDiscipline.code}`}
        rightTag="Part 2 · 135 min"
        ariaLabel={`Part 2 specialist track: ${activeDiscipline.name}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
              Part 2 · Active specialist track ({activeDiscipline.code}) · 135 min
            </span>
            <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--fg)]">
              {activeDiscipline.name}.
            </h2>
            <p className="mt-1 text-xs text-[var(--fg-2)]">{activeDiscipline.progressionLine}</p>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--warn)]">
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
                className="flex flex-col justify-between border border-[var(--rule)] bg-[var(--bg)] p-4 transition hover:border-[var(--warn)] hover:bg-[var(--surface-2)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--warn)]">
                      {lab.code} · {lab.level}
                    </span>
                    {passed ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--ok)]" aria-label="Passed" />
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs font-semibold leading-snug text-[var(--fg)]">
                    {lab.title}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--fg-2)]">
                    {lab.sampleArtefact
                      ? `Includes ${lab.sampleArtefact.format} sample + prompt card + Red-Flag Audit + 3-Q check.`
                      : lab.subtitle}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--fg)]">
                  <span>{passed ? "Review lab" : "Open lab"}</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            );
          })}
        </div>
      </DrawingSheet>

      {/* A-05: Part 3 Capstone & Part 4 Mastery */}
      <DrawingSheet
        code="A-05 · Capstone & Mastery"
        rightTag="Parts 3 & 4"
        ariaLabel="Part 3 Capstone and Part 4 Practice Champion Mastery"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border border-[var(--rule)] bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
                Part 3 · 45 min · CPD Practitioner
              </span>
              <ShieldCheck
                className={`h-4 w-4 ${capstonePassed ? "text-[var(--ok)]" : "text-[var(--warn)]"}`}
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-1.5 font-display text-lg font-bold text-[var(--fg)]">
              Cross-discipline handover and capstone.
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              Review consultant handover guidelines, pass the &ldquo;Spot 3 Planted Traps&rdquo;
              exam for {activeDiscipline.shortName}, and record your RICS Written Reliability
              Decision.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/learn/${PART_3_HANDOVER_LESSON.slug}`}
                className="border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--fg)] hover:border-[var(--fg)]"
              >
                1. Handover lesson
              </Link>
              <Link
                href="/capstone"
                className="border border-[var(--fg)] bg-[var(--fg)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--bg)] hover:opacity-90"
              >
                2. Capstone ({capstonePassed ? "Passed" : "Take exam"})
              </Link>
            </div>
          </div>

          <div className="border border-[var(--rule)] bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]">
                Part 4 · Optional · 90 min
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--fg-3)]">
                {
                  PART_4_LESSONS.filter(
                    (l) => completedSet.has(l.slug) && Boolean(summary.quizzes[l.slug]?.passed)
                  ).length
                }
                /3 modules
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-lg font-bold text-[var(--fg)]">
              Practice champion mastery track.
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              Author shared team <code className="font-mono text-[var(--fg)]">SKILL.md</code>{" "}
              playbooks and read-only MCP connectors, deterministic check scripts, and a firm-wide
              RAG risk register with 20-case golden evals.
            </p>
            <Link
              href={`/learn/${PART_4_LESSONS[0].slug}`}
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--fg)] hover:text-[var(--warn)]"
            >
              <span>Start Part 4 mastery</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </DrawingSheet>

      <HumanSignOffNotice compact />

      <footer className="border-t border-[var(--rule)] pt-4 pb-6 font-mono text-[11px] text-[var(--fg-3)]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong className="font-medium text-[var(--fg)]">Academy.lab</strong> ·{" "}
            <a
              href="https://development-awareness-website.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--rule-2)] underline-offset-4 hover:text-[var(--fg)]"
            >
              Development Awareness. Lab
            </a>
          </p>
          <p>
            Aligned with March 2026 RICS Responsible Use of AI · Educational guidance only.
          </p>
        </div>
      </footer>
    </div>
  );
}
