import type { Topic } from "./curriculum";
import type { Book } from "./notebook";

export type Reel = { lesson: Topic; part: number; markdown: string };

/** Split at Markdown headings, never inside fenced code blocks. Keep the original content in order. */
export function splitLesson(markdown: string): string[] {
  const body = markdown
    .replace(/^> For the complete documentation index,[^\n]*\n\s*/, "")
    .replace(/^\s*# [^\n]+\n?/, "");
  const chunks: string[] = [];
  let lines: string[] = [];
  let fence: { mark: string; count: number } | null = null;
  function flush() {
    const section = lines.join("\n").trim();
    if (section) chunks.push(section);
    lines = [];
  }
  for (const line of body.split("\n")) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (marker) {
      const [, marks, rest] = marker;
      if (!fence) fence = { mark: marks[0], count: marks.length };
      else if (marks[0] === fence.mark && marks.length >= fence.count && !rest.trim()) fence = null;
    } else if (!fence && /^ {0,3}#{2,6}\s+/.test(line)) {
      flush();
    }
    lines.push(line);
  }
  flush();
  return chunks.length ? chunks : [body];
}

export function reelsForBook(book: Book, bodies: Record<string, string>): Reel[] {
  return book.pages.flatMap(lesson => splitLesson(bodies[lesson.slug] ?? "").map((markdown, part) => ({ lesson, part, markdown })));
}

export type Edges = { top: boolean; bottom: boolean };
export function reelSwipeDirection(dx: number, dy: number, start: Edges, end: Edges): -1 | 0 | 1 {
  if (Math.abs(dy) < 45 || Math.abs(dy) < Math.abs(dx) * 1.2) return 0;
  if (dy < 0 && start.bottom && end.bottom) return 1;
  if (dy > 0 && start.top && end.top) return -1;
  return 0;
}

export type ReelPosition = { book: string; lesson: string; part: number };
export type ReelBookmark = ReelPosition & { title: string; bookTitle: string };

export function reelPositionKey(position: ReelPosition) {
  return `${position.book}:${position.lesson}:${position.part}`;
}

export function findReelIndex(reels: Reel[], position: ReelPosition) {
  const exact = reels.findIndex(reel => reel.lesson.slug === position.lesson && reel.part === position.part);
  if (exact >= 0) return exact;
  return Math.max(0, reels.findIndex(reel => reel.lesson.slug === position.lesson));
}

export function readReelBookmarks(raw: string | null): ReelBookmark[] {
  try {
    const values: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(values)) return [];
    const seen = new Set<string>();
    return values.filter((value): value is ReelBookmark => {
      if (!value || typeof value.book !== "string" || typeof value.lesson !== "string" || !Number.isInteger(value.part) || value.part < 0 || typeof value.title !== "string" || typeof value.bookTitle !== "string") return false;
      const key = reelPositionKey(value);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  } catch { return []; }
}

export function toggleReelBookmark(bookmarks: ReelBookmark[], bookmark: ReelBookmark): ReelBookmark[] {
  const key = reelPositionKey(bookmark);
  return bookmarks.some(value => reelPositionKey(value) === key)
    ? bookmarks.filter(value => reelPositionKey(value) !== key)
    : [bookmark, ...bookmarks];
}
