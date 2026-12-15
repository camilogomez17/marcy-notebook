import type { Bundle } from "./notebook";

export async function loadNotebook(version: string) {
  const key = "/notebook-data";
  let cache: Cache | undefined;
  let previous: Bundle | undefined;
  function validate(data: Bundle) {
    if (
      !data.version ||
      !data.books.length ||
      !data.books.every((book) =>
        book.pages.every(
          (page) =>
            typeof data.bodies[page.slug] === "string" &&
            data.bodies[page.slug].length,
        ),
      )
    )
      throw Error("Incomplete notebook");
    return data;
  }
  try {
    cache = await caches.open("marcy-notebook-v1");
    const hit = await cache.match(key);
    if (hit) previous = validate(await hit.json());
    if (previous?.version === version) return { data: previous, saved: true };
  } catch {
    /* Private browsing or damaged entry. */
  }
  try {
    const response = await fetch(key, {
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw Error("Download failed");
    const data = validate(await response.json());
    if (data.version !== version) throw Error("Version mismatch");
    if (cache) {
      try {
        await cache.put(key, Response.json(data));
        return { data, saved: true };
      } catch {
        /* Keep using memory when storage is full. */
      }
    }
    return { data, saved: false };
  } catch (error) {
    if (previous) return { data: previous, saved: true };
    throw error;
  }
}
