import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LearnProof Live — AI Oral Defense & Proof-of-Skill Platform",
  description:
    "Verify real understanding instead of AI copy-paste. Live Socratic oral defense, automated DevOps lab verification, real-time concept dependency graphs, and cohort misconception radar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
