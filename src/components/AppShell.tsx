"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { DISCIPLINES, getDisciplineInfo } from "@/data/disciplines";
import { MODULE_0_LESSONS, PART_1_LESSONS } from "@/data/core-curriculum";
import { getLabsForDiscipline } from "@/data/curriculum";
import { PART_3_HANDOVER_LESSON, PART_4_LESSONS } from "@/data/part3-and-part4";
import type { DisciplineSlug, LearnerProgressSummary } from "@/data/types";

interface AppShellProps {
  summary: LearnerProgressSummary;
  children: ReactNode;
}

export function AppShell({ summary, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switchingDiscipline, setSwitchingDiscipline] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const activeDiscipline = summary.user.primaryDiscipline;
  const activeDisciplineInfo = getDisciplineInfo(activeDiscipline);
  const completedSet = new Set(summary.completedLessonSlugs);
  const activeLabs = getLabsForDiscipline(activeDiscipline);
  const fastTracked = summary.diagnostic?.recommendedPathway === "level_2";
  const capstonePassed = Boolean(summary.capstones[activeDiscipline]?.passed);

  async function handleDisciplineChange(nextSlug: DisciplineSlug) {
    if (nextSlug === activeDiscipline || switchingDiscipline) return;
    setSwitchingDiscipline(true);
    setSwitchError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ primaryDiscipline: nextSlug }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSwitchError(
          data.error || "Could not switch your discipline right now. Please try again."
        );
        return;
      }
      // If learner is currently viewing another track's Part 2 lab, route cleanly to Lab 1 of the newly selected track
      if (pathname.startsWith("/learn/p2-")) {
        const nextTrackFirstLab = getLabsForDiscipline(nextSlug)[0];
        if (nextTrackFirstLab) {
          router.push(`/learn/${nextTrackFirstLab.slug}`);
        }
      }
      router.refresh();
      setMobileOpen(false);
    } catch {
      setSwitchError("Connection interrupted while switching discipline. Please retry.");
    } finally {
      setSwitchingDiscipline(false);
    }
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#f3efe6] text-[#181715]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-[#e3ddd2] px-4 py-4">
        <Link
          href="/dashboard"
          className="group flex items-center gap-2.5"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#181715] font-mono text-xs font-bold tracking-tight text-[#f8f6f1]">
            PA
          </span>
          <div className="leading-tight">
            <span className="block font-display text-base font-semibold text-[#181715]">
              Property AI Academy
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[#746e64]">
              RICS 2026 Aligned
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-[#504c45] hover:bg-[#e7e1d5] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Discipline Role Switcher */}
      <div className="border-b border-[#e3ddd2] bg-[#ede8dd] px-4 py-3.5">
        <label
          htmlFor="sidebar-discipline-switcher"
          className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#666056]"
        >
          Active Specialist Field
        </label>
        <select
          id="sidebar-discipline-switcher"
          value={activeDiscipline}
          disabled={switchingDiscipline}
          onChange={(e) => handleDisciplineChange(e.target.value as DisciplineSlug)}
          className="mt-1.5 w-full rounded-md border border-[#cfc7b8] bg-white px-2.5 py-2 text-xs font-medium text-[#181715] shadow-2xs transition focus:border-[#b84a27] focus:outline-none disabled:opacity-60"
        >
          {DISCIPLINES.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
        {switchError ? (
          <p className="mt-1.5 text-xs text-[#9f2525]">{switchError}</p>
        ) : (
          <p className="mt-1.5 text-[11px] leading-snug text-[#666056]">
            Part 2 &amp; Capstone filter to{" "}
            <strong className="font-medium text-[#181715]">{activeDisciplineInfo.shortName}</strong>.
          </p>
        )}
      </div>

      {/* Navigation Scroll List */}
      <nav aria-label="Academy curriculum navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {/* Main Views */}
        <div className="space-y-1">
          <NavItem
            href="/dashboard"
            active={pathname === "/dashboard"}
            icon={<LayoutDashboard className="h-4 w-4" />}
            label="Learner Dashboard"
            onNavigate={() => setMobileOpen(false)}
          />
          <NavItem
            href="/diagnostic"
            active={pathname === "/diagnostic"}
            icon={<Compass className="h-4 w-4" />}
            label="5-Question Diagnostic"
            badge={summary.diagnostic ? `${summary.diagnostic.score}/5` : "Start"}
            onNavigate={() => setMobileOpen(false)}
          />
          <NavItem
            href="/toolkit"
            active={pathname === "/toolkit" || pathname.startsWith("/certificates/")}
            icon={<FolderKanban className="h-4 w-4" />}
            label="AI Toolkit, Logs & CPD"
            badge={
              summary.certificates.length > 0
                ? `${summary.certificates.length} cert`
                : undefined
            }
            onNavigate={() => setMobileOpen(false)}
          />
        </div>

        {/* Module 0 */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#666056]">
              Module 0 · AI Basics
            </span>
            <span className="font-mono text-[10px] text-[#746e64]">
              {fastTracked ? "Optional review" : "30 min"}
            </span>
          </div>
          <div className="space-y-0.5">
            {MODULE_0_LESSONS.map((lesson) => (
              <LessonNavLink
                key={lesson.slug}
                href={`/learn/${lesson.slug}`}
                active={pathname === `/learn/${lesson.slug}`}
                code={lesson.code}
                title={lesson.title}
                completed={completedSet.has(lesson.slug)}
                onNavigate={() => setMobileOpen(false)}
              />
            ))}
          </div>
        </div>

        {/* Part 1 */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#666056]">
              Part 1 · Industry Core
            </span>
            <span className="font-mono text-[10px] text-[#746e64]">60 min</span>
          </div>
          <div className="space-y-0.5">
            {PART_1_LESSONS.map((lesson) => (
              <LessonNavLink
                key={lesson.slug}
                href={`/learn/${lesson.slug}`}
                active={pathname === `/learn/${lesson.slug}`}
                code={lesson.code}
                title={lesson.title}
                completed={completedSet.has(lesson.slug)}
                onNavigate={() => setMobileOpen(false)}
              />
            ))}
          </div>
        </div>

        {/* Part 2 — Active Specialist Discipline Track */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#b84a27]">
              Part 2 · {activeDisciplineInfo.shortName}
            </span>
            <span className="font-mono text-[10px] text-[#746e64]">135 min</span>
          </div>
          <div className="space-y-0.5">
            {activeLabs.map((lab) => (
              <LessonNavLink
                key={lab.slug}
                href={`/learn/${lab.slug}`}
                active={pathname === `/learn/${lab.slug}`}
                code={lab.code}
                title={lab.title.replace(/^Lab \d+:\s*/, "")}
                completed={
                  completedSet.has(lab.slug) && Boolean(summary.quizzes[lab.slug]?.passed)
                }
                onNavigate={() => setMobileOpen(false)}
              />
            ))}
          </div>
        </div>

        {/* Part 3 — Handover & Capstone */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#666056]">
              Part 3 · Capstone &amp; CPD
            </span>
            <span className="font-mono text-[10px] text-[#746e64]">45 min</span>
          </div>
          <div className="space-y-0.5">
            <LessonNavLink
              href={`/learn/${PART_3_HANDOVER_LESSON.slug}`}
              active={pathname === `/learn/${PART_3_HANDOVER_LESSON.slug}`}
              code={PART_3_HANDOVER_LESSON.code}
              title="Cross-Discipline Handover"
              completed={completedSet.has(PART_3_HANDOVER_LESSON.slug)}
              onNavigate={() => setMobileOpen(false)}
            />
            <NavItem
              href="/capstone"
              active={pathname === "/capstone"}
              icon={
                capstonePassed ? (
                  <CheckCircle2 className="h-4 w-4 text-[#1e6b47]" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )
              }
              label="Spot 3 Traps Capstone"
              badge={capstonePassed ? "Passed" : "Exam"}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>

        {/* Part 4 — Practice Champion Mastery */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#666056]">
              Part 4 · Practice Champion
            </span>
            <span className="font-mono text-[10px] text-[#746e64]">90 min</span>
          </div>
          <div className="space-y-0.5">
            {PART_4_LESSONS.map((mod) => (
              <LessonNavLink
                key={mod.slug}
                href={`/learn/${mod.slug}`}
                active={pathname === `/learn/${mod.slug}`}
                code={mod.code}
                title={mod.title}
                completed={
                  completedSet.has(mod.slug) && Boolean(summary.quizzes[mod.slug]?.passed)
                }
                onNavigate={() => setMobileOpen(false)}
              />
            ))}
          </div>
        </div>
      </nav>

      {/* Account Footer */}
      <div className="border-t border-[#e3ddd2] bg-[#ede8dd] px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#181715]">
              {summary.user.fullName}
            </p>
            <p className="truncate font-mono text-[11px] text-[#666056]">
              {summary.activePathwayLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            className="inline-flex items-center gap-1 rounded-md border border-[#cfc7b8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4e4a43] transition hover:border-[#181715] hover:text-[#181715] disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f6f1] lg:flex">
      {/* Desktop Persistent Sidebar */}
      <aside className="no-print hidden w-76 shrink-0 border-r border-[#e3ddd2] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <div className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-[#e3ddd2] bg-[#f8f6f1]/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open curriculum navigation"
          className="inline-flex items-center gap-2 rounded-md border border-[#cfc7b8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#181715]"
        >
          <Menu className="h-4 w-4" />
          <span>Curriculum</span>
        </button>
        <Link href="/dashboard" className="font-display text-base font-semibold text-[#181715]">
          Property AI Academy
        </Link>
        <Link
          href="/toolkit"
          aria-label="Personal AI Toolkit and Certificates"
          className="inline-flex items-center gap-1 rounded-md bg-[#fbf1ec] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#b84a27]"
        >
          <Award className="h-3.5 w-3.5" />
          <span className="tabular-nums">{summary.completionPercent}%</span>
        </Link>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen ? (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#181715]/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-80 max-w-[86vw] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Desktop Status Ribbon */}
        <header className="no-print hidden items-center justify-between border-b border-[#e3ddd2] bg-[#f8f6f1]/95 px-8 py-3 lg:flex">
          <div className="flex items-center gap-3 text-xs text-[#504c45]">
            <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#181715]">
              <BookOpen className="h-3.5 w-3.5 text-[#b84a27]" />
              {summary.activePathwayLabel} · {summary.activePathwayHours}
            </span>
            <span className="text-[#cfc7b8]">|</span>
            <span>
              Track: <strong className="font-medium text-[#181715]">{activeDisciplineInfo.name}</strong>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-28 overflow-hidden rounded-full bg-[#e3ddd2]">
                <div
                  className="h-full rounded-full bg-[#b84a27] transition-all"
                  style={{ width: `${summary.completionPercent}%` }}
                />
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#181715]">
                {summary.completionPercent}%
              </span>
            </div>
            <Link
              href="/toolkit"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#cfc7b8] bg-white px-3 py-1.5 text-xs font-medium text-[#181715] transition hover:border-[#b84a27] hover:text-[#b84a27]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#b84a27]" />
              <span>Toolkit &amp; CPD</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function NavItem({
  href,
  active,
  icon,
  label,
  badge,
  onNavigate,
}: {
  href: string;
  active: boolean;
  icon: ReactNode;
  label: string;
  badge?: string;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs font-medium transition ${
        active
          ? "bg-[#181715] text-[#f8f6f1]"
          : "text-[#3a3630] hover:bg-[#e7e1d5] hover:text-[#181715]"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="shrink-0">{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      {badge ? (
        <span
          className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
            active
              ? "bg-white/15 text-[#f8f6f1]"
              : "bg-white text-[#504c45] border border-[#ddd6c8]"
          }`}
        >
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

function LessonNavLink({
  href,
  active,
  code,
  title,
  completed,
  onNavigate,
}: {
  href: string;
  active: boolean;
  code: string;
  title: string;
  completed: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`flex items-start gap-2 rounded-md px-2.5 py-1.5 text-xs transition ${
        active
          ? "bg-white font-semibold text-[#b84a27] shadow-2xs ring-1 ring-[#e6c2b4]"
          : "text-[#47433c] hover:bg-[#e7e1d5] hover:text-[#181715]"
      }`}
    >
      <span className="mt-0.5 shrink-0">
        {completed ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-[#1e6b47]" aria-label="Completed" />
        ) : (
          <span
            className={`inline-block h-3.5 w-3.5 rounded-full border ${
              active ? "border-[#b84a27]" : "border-[#b7afa0]"
            }`}
          />
        )}
      </span>
      <span className="min-w-0 flex-1 leading-snug">
        <span className="mr-1.5 font-mono text-[10px] text-[#746e64]">{code}</span>
        <span>{title}</span>
      </span>
    </Link>
  );
}
