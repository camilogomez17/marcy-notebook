import type { Metadata } from "next";
import Link from "next/link";
import "highlight.js/styles/github-dark.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Marcy Curriculum", template: "%s | Marcy Curriculum" },
  description: "A local reader for the Marcy Lab School curriculum.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/">Marcy Curriculum</Link>
        </header>
        {children}
      </body>
    </html>
  );
}
