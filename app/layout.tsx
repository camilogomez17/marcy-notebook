import type { Metadata } from "next";
import Link from "next/link";
import "highlight.js/styles/github-dark.css";
import "./globals.css";
import OfflineTools from "@/components/offline-tools";
import {books, lessons, lessonHref} from "@/lib/curriculum";

export const metadata: Metadata = {
  title: { default: "Marcy Notebook", template: "%s | Marcy Notebook" },
  description: "A local reader for the Marcy Lab School curriculum.",
  manifest: "/manifest.webmanifest",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/">Marcy Notebook</Link>
          <span className="school-label">Marcy Lab School • Software Engineering</span>
        </header>
        <OfflineTools paths={["/", ...books.filter(b=>b.pages.length).map(b=>`/books/${b.slug}`), ...Array.from(lessons.keys(), lessonHref)]} />
        {children}
      </body>
    </html>
  );
}
