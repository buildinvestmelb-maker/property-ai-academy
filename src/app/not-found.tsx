import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { DrawingSheet } from "@/components/DrawingSheet";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-16 text-[var(--fg)]">
      <div className="w-full max-w-md">
        <DrawingSheet code="404 · Not Found" rightTag="Academy.lab">
          <div className="flex items-center gap-2.5 border-b border-[var(--rule)] pb-4">
            <BrandMark className="h-6 w-6 text-[var(--fg)]" />
            <div>
              <span className="block font-display text-sm font-bold tracking-[-0.02em] text-[var(--fg)]">
                Academy.lab
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-3)]">
                Development Awareness. Lab
              </span>
            </div>
          </div>

          <p className="mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
            404 · Page not available
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-[var(--fg)]">
            We could not find that record or page.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--fg-2)]">
            The page may have moved, or this record belongs to a private account that you do not
            have permission to view.
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Workspace</span>
            </Link>
            <Link
              href="/toolkit"
              className="inline-flex items-center border border-[var(--rule-2)] bg-[var(--bg)] px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.05em] text-[var(--fg)] transition hover:border-[var(--fg)]"
            >
              AI Toolkit
            </Link>
          </div>
        </DrawingSheet>
      </div>
    </main>
  );
}
