import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Property AI Academy — Practical AI Upskilling for the Built Environment",
    template: "%s · Property AI Academy",
  },
  description:
    "Self-paced, cloud-hosted AI learning platform for all seven disciplines of the Australian property development industry, aligned with the March 2026 RICS Responsible Use of AI standard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-AU"
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#f8f6f1] text-[#181715] antialiased selection:bg-[#fbf1ec] selection:text-[#97391b]">
        {children}
      </body>
    </html>
  );
}
