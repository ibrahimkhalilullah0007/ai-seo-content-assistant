import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI SEO Content Assistant by Ibrahim Khalil Ullah",
  description:
    "A Next.js and TypeScript content assistant with prompt templates, streaming answers, history and a clearly labelled demo mode.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link className="brand" href="/">
            <span className="brandMark" aria-hidden="true">
              IK
            </span>
            <span>
              <strong>AI SEO Content Assistant</strong>
              <small>Next.js and TypeScript portfolio project</small>
            </span>
          </Link>
          <nav aria-label="Main">
            <Link href="/">Home</Link>
            <Link href="/templates">Templates</Link>
            <Link className="navCta" href="/studio">
              Open the studio
            </Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <p>
            Built by Ibrahim Khalil Ullah, full stack developer and SEO
            specialist in Cumilla, Bangladesh. Sample content only. Demo mode
            output is labelled on every result.
          </p>
          <p>
            <a href="https://github.com/ibrahimkhalilullah0007/ai-seo-content-assistant">
              View the code on GitHub
            </a>
            {"  ·  "}
            <a href="https://ibrahimkhalilullah.vercel.app">
              See the full showcase
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
