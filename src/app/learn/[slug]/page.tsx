import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { loadOptionalPageState } from "@/lib/page-auth";
import { getLessonBySlug } from "@/data/curriculum";
import { getDisciplineInfo } from "@/data/disciplines";
import { AppShell } from "@/components/AppShell";
import { DrawingSheet } from "@/components/DrawingSheet";
import { HumanSignOffNotice } from "@/components/GuardrailBanners";
import { SampleArtefactCard } from "@/components/SampleArtefactCard";
import { PromptComparisonCard } from "@/components/PromptComparisonCard";
import { RedFlagAuditCard } from "@/components/RedFlagAuditCard";
import {
  LessonCompletionBadge,
  LessonWorkspaceClient,
} from "@/components/LessonWorkspaceClient";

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

  const initialState = await loadOptionalPageState();
  const disciplineLabel = lesson.disciplineSlug
    ? getDisciplineInfo(lesson.disciplineSlug).name
    : null;

  return (
    <AppShell initialState={initialState}>
      <article className="space-y-6">
        {/* Lesson Brief Sheet */}
        <DrawingSheet
          code={`L-00 · ${lesson.code}`}
          rightTag={`${lesson.level} · ${lesson.durationMinutes} min`}
          ariaLabel={`Lesson header: ${lesson.title}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="border border-[var(--warn)] bg-[var(--warn-tint)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
                {lesson.code} · {disciplineLabel ?? PART_LABELS[lesson.part]}
              </span>
              <span className="border border-[var(--rule-2)] bg-[var(--surface-2)] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-2)]">
                {lesson.level}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--fg-3)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {lesson.durationMinutes} min
              </span>
              <LessonCompletionBadge slug={lesson.slug} />
            </div>
          </div>

          <h1 className="mt-3 font-display text-2xl font-bold leading-snug text-[var(--fg)] sm:text-3xl">
            {lesson.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--fg-2)]">{lesson.subtitle}</p>

          {/* Learning Objectives */}
          <div className="mt-5 border border-[var(--rule)] bg-[var(--bg)] p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--fg-3)]">
              What you will practise
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--fg-2)]">
              {lesson.objectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[var(--warn)]" />
                  <span className="leading-relaxed">{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </DrawingSheet>

        {/* Mandatory Human Sign-Off Guardrail on all Specialist Labs & Core Governance */}
        {lesson.showHumanSignOffNotice ? <HumanSignOffNotice /> : null}

        {/* Reading Sections */}
        <div className="space-y-5">
          {lesson.sections.map((section, idx) => (
            <DrawingSheet
              key={section.heading}
              code={`L-0${idx + 1} · Reading`}
              rightTag={lesson.code}
            >
              <h2 className="font-display text-xl font-bold text-[var(--fg)]">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--fg-2)]">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              {section.bullets ? (
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--fg-2)]">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--warn)]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.table ? (
                <div className="mt-4 overflow-x-auto border border-[var(--rule)]">
                  <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                    <thead className="bg-[var(--surface-2)] text-[var(--fg)]">
                      <tr>
                        {section.table.headers.map((header) => (
                          <th
                            key={header}
                            scope="col"
                            className="border-b border-[var(--rule)] px-3.5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em]"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--rule)] bg-[var(--bg)]">
                      {section.table.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className={`px-3.5 py-3 align-top leading-relaxed ${
                                cellIdx === 0
                                  ? "font-semibold text-[var(--fg)]"
                                  : "text-[var(--fg-2)]"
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
                  className={`mt-4 border border-l-2 p-4 text-xs leading-relaxed text-[var(--fg-2)] ${
                    section.callout.tone === "warning"
                      ? "border-[var(--danger)] bg-[var(--danger-tint)]"
                      : section.callout.tone === "guardrail"
                        ? "border-[var(--warn)] bg-[var(--warn-tint)]"
                        : "border-[var(--ok)] bg-[var(--ok-tint)]"
                  }`}
                >
                  <p
                    className={`font-mono text-[11px] font-semibold uppercase tracking-[0.05em] ${
                      section.callout.tone === "warning"
                        ? "text-[var(--danger)]"
                        : section.callout.tone === "guardrail"
                          ? "text-[var(--warn)]"
                          : "text-[var(--ok)]"
                    }`}
                  >
                    {section.callout.title}
                  </p>
                  <p className="mt-1">{section.callout.body}</p>
                </div>
              ) : null}
            </DrawingSheet>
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
        <LessonWorkspaceClient lesson={lesson} />
      </article>
    </AppShell>
  );
}
