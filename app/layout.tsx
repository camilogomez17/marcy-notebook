import Notebook from "@/components/notebook";
import { version } from "@/lib/bundle";
import type { Metadata, Viewport } from "next";
import "highlight.js/styles/github-dark.css";
import "./globals.css";

export const viewport: Viewport = { themeColor: "#080b09", viewportFit: "cover" };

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
        <Notebook version={version}>{children}</Notebook>
      </body>
    </html>
  );
}
