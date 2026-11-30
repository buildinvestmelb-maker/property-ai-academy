"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Cloud,
  Compass,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { DISCIPLINES, getDisciplineInfo } from "@/data/disciplines";
import { MODULE_0_LESSONS, PART_1_LESSONS } from "@/data/core-curriculum";
import { getLabsForDiscipline } from "@/data/curriculum";
import { PART_3_HANDOVER_LESSON, PART_4_LESSONS } from "@/data/part3-and-part4";
import { AcademyServerBridge, useAcademyState } from "@/components/AcademyStateProvider";
import { AuthWelcomeForm } from "@/components/AuthWelcomeForm";
import { BrandMark } from "@/components/BrandMark";
import { OsBridgeSync } from "@/components/OsBridgeSync";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { OptionalPageState } from "@/lib/page-auth";
import type { DisciplineSlug } from "@/data/types";

interface AppShellProps {
  initialState: OptionalPageState;
  children: ReactNode;
}

export function AppShell({ initialState, children }: AppShellProps) {
  return (
    <AcademyServerBridge initialState={initialState}>
      <AppShellInner>{children}</AppShellInner>
    </AcademyServerBridge>
  );
}

function AppShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    mode,
    summary,
    cloudConfigured,
    cloudNotice,
    hasLocalGuestData,
    authModalOpen,
    authModalInitialMode,
    openAuthModal,
    closeAuthModal,
    setDiscipline,
    syncGuestProgressToCloud,
    signOut,
  } = useAcademyState();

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

  useEffect(() => {
    if (!authModalOpen && !mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (authModalOpen) closeAuthModal();
        if (mobileOpen) setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authModalOpen, mobileOpen, closeAuthModal]);

  async function handleDisciplineChange(nextSlug: DisciplineSlug) {
    if (nextSlug === activeDiscipline || switchingDiscipline) return;
    setSwitchingDiscipline(true);
    setSwitchError(null);
    try {
      const res = await setDiscipline(nextSlug);
      if (!res.ok) {
        setSwitchError(res.error || "Could not switch your discipline right now. Please try again.");
        return;
      }
      if (pathname.startsWith("/learn/p2-")) {
        const nextTrackFirstLab = getLabsForDiscipline(nextSlug)[0];
        if (nextTrackFirstLab) {
          router.push(`/learn/${nextTrackFirstLab.slug}`);
        }
      }
      setMobileOpen(false);
    } finally {
      setSwitchingDiscipline(false);
    }
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      setMobileOpen(false);
    } finally {
      setSigningOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[var(--bg-2)] text-[var(--fg)]">
      {/* Brand Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[var(--rule)] px-4 py-4">
        <div className="flex min-w-0 items-start gap-2.5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            aria-label="Academy.lab workspace home"
            className="mt-0.5 shrink-0 text-[var(--fg)] transition hover:opacity-80"
          >
            <BrandMark className="h-6 w-6" />
          </Link>
          <div className="min-w-0 leading-tight">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="block font-display text-base font-bold tracking-[-0.02em] text-[var(--fg)]"
            >
              Academy.lab
            </Link>
            <a
              href="https://development-awareness-website.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-3)] transition hover:text-[var(--fg)]"
            >
              Development Awareness. Lab
            </a>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <ThemeToggle className="hidden lg:inline-grid" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="grid h-9 w-9 cursor-pointer place-items-center border border-[var(--rule-2)] text-[var(--fg-2)] hover:border-[var(--fg)] hover:text-[var(--fg)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Discipline Role Switcher */}
      <div className="border-b border-[var(--rule)] bg-[var(--surface-2)] px-4 py-3.5">
        <label
          htmlFor="sidebar-discipline-switcher"
          className="block font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]"
        >
          Active specialist field
        </label>
        <select
          id="sidebar-discipline-switcher"
          value={activeDiscipline}
          disabled={switchingDiscipline}
          onChange={(e) => void handleDisciplineChange(e.target.value as DisciplineSlug)}
          className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-2.5 py-2 text-xs font-medium text-[var(--fg)] transition focus:border-[var(--warn)] focus:outline-none disabled:opacity-60"
        >
          {DISCIPLINES.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
        {switchError ? (
          <p className="mt-1.5 text-xs text-[var(--danger)]">{switchError}</p>
        ) : (
          <p className="mt-1.5 text-[11px] leading-snug text-[var(--fg-3)]">
            Part 2 &amp; Capstone filter to{" "}
            <strong className="font-medium text-[var(--fg)]">
              {activeDisciplineInfo.shortName}
            </strong>
            .
          </p>
        )}
      </div>

      {/* Navigation Scroll List */}
      <nav
        aria-label="Academy curriculum navigation"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {/* Main Views */}
        <div className="space-y-1">
          <NavItem
            href="/"
            active={pathname === "/" || pathname === "/dashboard"}
            icon={<LayoutDashboard className="h-4 w-4" />}
            label="Academy workspace"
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
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]">
              Module 0 · AI Basics
            </span>
            <span className="font-mono text-[10px] text-[var(--fg-3)]">
              {fastTracked ? "Optional" : "30 min"}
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
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]">
              Part 1 · Industry Core
            </span>
            <span className="font-mono text-[10px] text-[var(--fg-3)]">60 min</span>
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
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
              Part 2 · {activeDisciplineInfo.shortName}
            </span>
            <span className="font-mono text-[10px] text-[var(--fg-3)]">135 min</span>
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
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]">
              Part 3 · Capstone &amp; CPD
            </span>
            <span className="font-mono text-[10px] text-[var(--fg-3)]">45 min</span>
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
                  <CheckCircle2 className="h-4 w-4 text-[var(--ok)]" />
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
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]">
              Part 4 · Practice Champion
            </span>
            <span className="font-mono text-[10px] text-[var(--fg-3)]">90 min</span>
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

      {/* Storage & Optional Cloud Sync Footer */}
      <div className="border-t border-[var(--rule)] bg-[var(--surface-2)] px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[var(--fg)]">
              {summary.user.fullName}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--fg-3)]">
              <span
                className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${
                  mode === "authenticated" ? "bg-[var(--ok)]" : "bg-[var(--warn)]"
                }`}
                aria-hidden="true"
              />
              <span className="truncate">
                {mode === "authenticated" ? "Cloud sync active" : "Local browser storage"}
              </span>
            </p>
          </div>
          {mode === "authenticated" ? (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              aria-label="Sign out"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--rule-2)] bg-[var(--bg)] px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-2)] transition hover:border-[var(--fg)] hover:text-[var(--fg)] disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAuthModal("login");
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--rule-2)] bg-[var(--bg)] px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg)] transition hover:border-[var(--warn)] hover:text-[var(--warn)]"
            >
              <Cloud className="h-3.5 w-3.5" />
              <span>Cloud Sync</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border focus:border-[var(--fg)] focus:bg-[var(--fg)] focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:text-[var(--bg)]"
      >
        Skip to content
      </a>

      <OsBridgeSync />

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Desktop Persistent Sidebar */}
        <aside className="no-print hidden w-76 shrink-0 border-r border-[var(--rule)] lg:sticky lg:top-0 lg:block lg:h-screen">
          {sidebarContent}
        </aside>

      {/* Mobile Top Bar */}
      <div className="no-print sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--rule)] bg-[var(--panel)] px-3 py-2.5 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open curriculum navigation"
          className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--rule-2)] bg-[var(--bg-2)] px-2.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg)]"
        >
          <Menu className="h-4 w-4" />
          <span>Menu</span>
        </button>

        <Link
          href="/"
          className="inline-flex min-w-0 items-center gap-2 font-display text-sm font-bold tracking-[-0.02em] text-[var(--fg)]"
        >
          <BrandMark className="h-5 w-5 shrink-0 text-[var(--fg)]" />
          <span className="truncate">Academy.lab</span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5">
          <ThemeToggle />
          <Link
            href="/toolkit"
            aria-label="AI Toolkit and CPD progress"
            className="inline-flex items-center gap-1 border border-[var(--rule-2)] bg-[var(--bg-2)] px-2 py-1.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--warn)]"
          >
            <Award className="h-3.5 w-3.5" />
            <span>{summary.completionPercent}%</span>
          </Link>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen ? (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-80 max-w-[88vw] border-r border-[var(--rule-2)]">
            {sidebarContent}
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Desktop Utility Bar */}
        <header className="no-print hidden items-center justify-between gap-4 border-b border-[var(--rule)] bg-[var(--bg)] px-8 py-3 lg:flex">
          <div className="flex min-w-0 items-center gap-3 text-xs text-[var(--fg-2)]">
            <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--fg)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--warn)]" aria-hidden="true" />
              {summary.activePathwayLabel} · {summary.activePathwayHours}
            </span>
            <span className="text-[var(--rule-2)]">/</span>
            <span className="truncate">
              Track:{" "}
              <strong className="font-medium text-[var(--fg)]">
                {activeDisciplineInfo.name}
              </strong>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-24 overflow-hidden bg-[var(--rule)]">
                <div
                  className="h-full bg-[var(--warn)] transition-all"
                  style={{ width: `${summary.completionPercent}%` }}
                />
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--fg)]">
                {summary.completionPercent}%
              </span>
            </div>

            {mode === "authenticated" ? (
              <span className="inline-flex items-center gap-1.5 border border-[var(--rule)] bg-[var(--bg-2)] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--ok)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ok)]" aria-hidden="true" />
                <span>Synced</span>
              </span>
            ) : (
              <button
                type="button"
                id="header-cloud-sync-btn"
                onClick={() => openAuthModal("register")}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--rule-2)] bg-[var(--bg-2)] px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-2)] transition hover:border-[var(--fg)] hover:text-[var(--fg)]"
              >
                <Cloud className="h-3.5 w-3.5 text-[var(--warn)]" aria-hidden="true" />
                <span>Cloud Sync / Sign In</span>
              </button>
            )}

            <Link
              href="/toolkit"
              className="inline-flex items-center gap-1.5 border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg)] transition hover:border-[var(--warn)] hover:text-[var(--warn)]"
            >
              <Award className="h-3.5 w-3.5 text-[var(--warn)]" aria-hidden="true" />
              <span>Toolkit &amp; CPD</span>
            </Link>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8"
        >
          {cloudNotice ? (
            <div
              role="status"
              className="no-print mb-5 border border-[var(--warn)] border-l-2 bg-[var(--warn-tint)] px-4 py-2.5 text-xs text-[var(--fg-2)]"
            >
              {cloudNotice}
            </div>
          ) : null}
          {children}
        </main>
      </div>
      </div>

      {/* Optional Cloud Sync / Sign-In Modal */}
      {authModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cloud-sync-modal-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={closeAuthModal}
            aria-hidden="true"
          />
          <div className="da-sheet relative z-10 w-full max-w-md bg-[var(--bg)]">
            <span className="da-tag da-tag-tl">SYNC · Optional Cloud Account</span>
            <span className="da-tag da-tag-tr">Academy.lab</span>
            <div className="da-sheet-in max-h-[90vh] overflow-y-auto">
              <div className="mb-4 flex items-start justify-between gap-3 border-b border-[var(--rule)] pb-3">
                <div>
                  <h2
                    id="cloud-sync-modal-title"
                    className="font-display text-xl font-bold text-[var(--fg)]"
                  >
                    Optional cloud sync.
                  </h2>
                  <p className="mt-1 text-xs text-[var(--fg-3)]">
                    Not required to study. Use only if you want cross-device Postgres sync.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeAuthModal}
                  aria-label="Close cloud sync dialog"
                  className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center border border-[var(--rule-2)] text-[var(--fg-2)] hover:border-[var(--fg)] hover:text-[var(--fg)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <AuthWelcomeForm
                initialMode={authModalInitialMode}
                initialDiscipline={activeDiscipline}
                initialName={summary.user.fullName}
                hasLocalGuestData={hasLocalGuestData}
                cloudConfigured={cloudConfigured}
                onSyncLocalProgress={syncGuestProgressToCloud}
                onAuthenticated={closeAuthModal}
              />
            </div>
          </div>
        </div>
      ) : null}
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
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-between gap-2 border px-2.5 py-2 text-xs font-medium transition ${
        active
          ? "border-[var(--rule-2)] border-l-2 border-l-[var(--warn)] bg-[var(--surface-2)] text-[var(--fg)]"
          : "border-transparent text-[var(--fg-2)] hover:border-[var(--rule)] hover:bg-[var(--sel)] hover:text-[var(--fg)]"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className={`shrink-0 ${active ? "text-[var(--warn)]" : "text-[var(--fg-3)]"}`}>
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </span>
      {badge ? (
        <span
          className={`shrink-0 border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase ${
            active
              ? "border-[var(--warn)] text-[var(--warn)]"
              : "border-[var(--rule-2)] bg-[var(--bg)] text-[var(--fg-3)]"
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
      aria-current={active ? "page" : undefined}
      className={`flex items-start gap-2 border px-2.5 py-1.5 text-xs transition ${
        active
          ? "border-[var(--rule-2)] border-l-2 border-l-[var(--warn)] bg-[var(--surface-2)] font-medium text-[var(--fg)]"
          : "border-transparent text-[var(--fg-2)] hover:border-[var(--rule)] hover:bg-[var(--sel)] hover:text-[var(--fg)]"
      }`}
    >
      <span className="mt-0.5 shrink-0">
        {completed ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--ok)]" aria-label="Completed" />
        ) : (
          <span
            className={`inline-block h-3.5 w-3.5 border ${
              active ? "border-[var(--warn)]" : "border-[var(--rule-2)]"
            }`}
          />
        )}
      </span>
      <span className="min-w-0 flex-1 leading-snug">
        <span className="mr-1.5 font-mono text-[10px] text-[var(--fg-3)]">{code}</span>
        <span>{title}</span>
      </span>
    </Link>
  );
}
