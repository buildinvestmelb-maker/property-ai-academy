import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { loadProtectedPage } from "@/lib/page-auth";
import { getAdjacentLessons, getLessonBySlug } from "@/data/curriculum";
import { getDisciplineInfo } from "@/data/disciplines";
import { AppShell } from "@/components/AppShell";
import { HumanSignOffNotice, ServiceRetryBanner } from "@/components/GuardrailBanners";
import { SampleArtefactCard } from "@/components/SampleArtefactCard";
import { PromptComparisonCard } from "@/components/PromptComparisonCard";
import { RedFlagAuditCard } from "@/components/RedFlagAuditCard";
import { LessonWorkspaceClient } from "@/components/LessonWorkspaceClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  return {
    title: lesson ? `${lesson.code}: ${lesson.title}` : "Lesson Not Found",
  };
}

const PART_LABELS: Record<string, string> = {
  "module-0": "Module 0 · AI Basics From Zero",
  "part-1": "Part 1 · Shared Industry Core & Governance",
  "part-2": "Part 2 · Specialist Field Track",
  "part-3": "Part 3 · Cross-Discipline Handover",
  "part-4": "Part 4 · Practice Champion Mastery",
};

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) {
    notFound();
  }

  const loaded = await loadProtectedPage(`/learn/${slug}`);
  if (!loaded.ok) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-14">
        <ServiceRetryBanner message={loaded.outageMessage} />
      </main>
    );
  }

  const { summary } = loaded;
  const effectiveDiscipline = lesson.disciplineSlug ?? summary.user.primaryDiscipline;
  const { prev, next } = getAdjacentLessons(lesson.slug, effectiveDiscipline);

  const nextHref =
    lesson.slug === "p3-l1-cross-discipline-handover"
      ? "/capstone"
      : next
        ? `/learn/${next.slug}`
        : "/toolkit";
  const nextLabel =
    lesson.slug === "p3-l1-cross-discipline-handover"
      ? "Next: Spot 3 Traps Capstone Exam"
      : next
        ? `Next: ${next.code}`
        : "Finish: Open Toolkit & CPD";

  const initialCompleted = summary.completedLessonSlugs.includes(lesson.slug);
  const initialQuiz = summary.quizzes[lesson.slug] ?? null;
  const disciplineLabel = lesson.disciplineSlug
    ? getDisciplineInfo(lesson.disciplineSlug).name
    : null;

  return (
    <AppShell summary={summary}>
      <article className="space-y-6">
        {/* Lesson Header */}
        <header className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#fbf1ec] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
                {lesson.code} · {disciplineLabel ?? PART_LABELS[lesson.part]}
              </span>
              <span className="rounded border border-[#e3ddd2] bg-[#f8f6f1] px-2.5 py-1 font-mono text-[11px] font-medium text-[#504c45]">
                {lesson.level}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[#666056]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {lesson.durationMinutes} min
              </span>
              {initialCompleted ? (
                <span className="inline-flex items-center gap-1 rounded bg-[#eef7f2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1e6b47]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                </span>
              ) : null}
            </div>
          </div>

          <h1 className="mt-3 font-display text-2xl font-semibold leading-snug text-[#181715] sm:text-3xl">
            {lesson.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#504c45]">{lesson.subtitle}</p>

          {/* Learning Objectives */}
          <div className="mt-5 rounded-lg border border-[#eae4d8] bg-[#faf8f4] p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#666056]">
              What You Will Practise
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-[#3a3630]">
              {lesson.objectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b84a27]" />
                  <span className="leading-relaxed">{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </header>

        {/* Mandatory Human Sign-Off Guardrail on all Specialist Labs & Core Governance */}
        {lesson.showHumanSignOffNotice ? <HumanSignOffNotice /> : null}

        {/* Reading Sections */}
        <div className="space-y-5">
          {lesson.sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs"
            >
              <h2 className="font-display text-xl font-semibold text-[#181715]">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#3a3630]">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              {section.bullets ? (
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#3a3630]">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b84a27]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.table ? (
                <div className="mt-4 overflow-x-auto rounded-lg border border-[#e3ddd2]">
                  <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                    <thead className="bg-[#f3efe6] text-[#181715]">
                      <tr>
                        {section.table.headers.map((header) => (
                          <th
                            key={header}
                            scope="col"
                            className="border-b border-[#e3ddd2] px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eee9de] bg-white">
                      {section.table.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className={`px-3.5 py-3 align-top leading-relaxed ${
                                cellIdx === 0
                                  ? "font-semibold text-[#181715]"
                                  : "text-[#47433c]"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              {section.callout ? (
                <div
                  className={`mt-4 rounded-lg border p-4 text-xs leading-relaxed ${
                    section.callout.tone === "warning"
                      ? "border-[#e5b7b7] bg-[#fdf0f0] text-[#6d1818]"
                      : section.callout.tone === "guardrail"
                        ? "border-[#e6cba0] bg-[#fdf6e9] text-[#5c3305]"
                        : "border-[#bddbc9] bg-[#eef7f2] text-[#174f35]"
                  }`}
                >
                  <p className="font-semibold">{section.callout.title}</p>
                  <p className="mt-1">{section.callout.body}</p>
                </div>
              ) : null}
            </section>
          ))}
        </div>

        {/* Downloadable Redacted Sample Pack(s) */}
        {lesson.sampleArtefact ? <SampleArtefactCard artefact={lesson.sampleArtefact} /> : null}
        {lesson.secondarySampleArtefact ? (
          <SampleArtefactCard artefact={lesson.secondarySampleArtefact} />
        ) : null}

        {/* Side-by-Side Prompt Comparison Card */}
        {lesson.promptComparison ? (
          <PromptComparisonCard prompt={lesson.promptComparison} />
        ) : null}

        {/* Interactive Red-Flag Audit Callout */}
        {lesson.redFlagAudit && lesson.redFlagAudit.length > 0 ? (
          <RedFlagAuditCard items={lesson.redFlagAudit} />
        ) : null}

        {/* Interactive Scenario Check + Completion Controls */}
        <LessonWorkspaceClient
          lesson={lesson}
          activeDiscipline={summary.user.primaryDiscipline}
          initialCompleted={initialCompleted}
          initialQuiz={initialQuiz}
          prevHref={prev ? `/learn/${prev.slug}` : "/dashboard"}
          prevLabel={prev ? `Back: ${prev.code}` : "Dashboard"}
          nextHref={nextHref}
          nextLabel={nextLabel}
        />
      </article>
    </AppShell>
  );
}
