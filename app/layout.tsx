import type { Metadata } from "next";
import Link from "next/link";
import { sections } from "@/lib/sections";
import "highlight.js/styles/github-dark.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Marcy Notebook", template: "%s | Marcy Notebook" },
  description: "Study resources for the Marcy Lab School curriculum.",
  manifest: "/manifest.webmanifest",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <style>{`body:has(> .marcy-desktop) > .site-header { display: none; }`}</style>
        <header className="site-header">
          <Link href="/">Marcy Notebook</Link>
          <nav className="section-links" aria-label="Main navigation">
            {sections.map(({ slug, title }) => (
              <Link href={`/${slug}`} key={slug}>{title}</Link>
            ))}
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
