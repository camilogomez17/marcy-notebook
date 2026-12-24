import Link from "next/link";

export default function StudyNav({ mode }: { mode: "game" | "reels" }) {
  return <nav className="study-nav" aria-label="Study modes">
    <Link href="/" prefetch={false} className="study-home desktop-study-link" aria-label="Home">⌂ <span>Notebook</span></Link>
    <Link href="/game" prefetch={false} aria-current={mode === "game" ? "page" : undefined}>Play</Link>
    <Link href="/reels" prefetch={false} aria-current={mode === "reels" ? "page" : undefined}>Reels</Link>
    <Link href="/bookshelf" prefetch={false} className="desktop-study-link">Books</Link>
  </nav>;
}
