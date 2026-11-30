import type { Metadata } from "next";
import { AcademyStateProvider } from "@/components/AcademyStateProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Academy.lab · Development Awareness. Lab",
    template: "%s · Academy.lab",
  },
  description:
    "Self-paced AI learning workspace across all seven disciplines of Australia's property and built environment, aligned with the March 2026 RICS Responsible Use of AI standard.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('da-f-theme');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark');}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-AU" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hubot+Sans:wdth,wght@75..125,200..900&family=Mona+Sans:wdth,wght@75..125,200..900&family=Geist+Mono:wght@300..700&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased">
        <AcademyStateProvider>{children}</AcademyStateProvider>
      </body>
    </html>
  );
}
