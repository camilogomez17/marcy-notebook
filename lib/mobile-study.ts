/** Phones, narrow browser windows, and touch-first tablets use the two-mode study interface. */
export const mobileStudyQuery = "(max-width: 720px), (hover: none) and (pointer: coarse)";

/** Translate the notebook's desktop routes into a mobile study mode. */
export function mobileStudyUrl(url: URL): URL {
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (path === "/game" || path === "/reels") return url;
  if (path === "/") return new URL("/game", url.origin);
  if (path === "/bookshelf") return new URL("/reels", url.origin);
  if (path.startsWith("/books/")) {
    const target = new URL("/reels", url.origin);
    target.searchParams.set("book", path.slice("/books/".length));
    return target;
  }
  if (path.startsWith("/learn/")) {
    const target = new URL("/reels", url.origin);
    target.searchParams.set("lesson", path.slice("/learn/".length));
    return target;
  }
  return url;
}

export function reelTarget(search: string): { book: string; lesson: string; part: number } | null {
  const params = new URLSearchParams(search);
  const book = params.get("book") ?? "";
  const lesson = params.get("lesson") ?? "";
  const partValue = params.get("part");
  const part = partValue && /^\d+$/.test(partValue) && Number.isSafeInteger(Number(partValue)) ? Number(partValue) : 0;
  return book || lesson ? { book, lesson, part } : null;
}

export function reelSectionUrl(origin: string, position: { book: string; lesson: string; part: number }) {
  const url = new URL("/reels", origin);
  url.searchParams.set("book", position.book);
  url.searchParams.set("lesson", position.lesson);
  url.searchParams.set("part", String(position.part));
  return url.href;
}
