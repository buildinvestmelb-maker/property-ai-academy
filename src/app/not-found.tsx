import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-4 py-16">
      <div className="max-w-md rounded-xl border border-[#e3ddd2] bg-white p-8 text-center shadow-2xs">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#b84a27]">
          404 · Page Not Available
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[#181715]">
          We could not find that record or page.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#504c45]">
          The page may have moved, or this record belongs to a private account that you do not
          have permission to view.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#181715] px-4 py-2 text-xs font-semibold text-[#f8f6f1] transition hover:bg-[#b84a27]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Dashboard</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-4 py-2 text-xs font-semibold text-[#181715] hover:border-[#181715]"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
