import { createHash } from "node:crypto";
import { books, lessons, readLesson } from "./curriculum";

const bodies = Object.fromEntries(
  Array.from(lessons, ([slug, lesson]) => {
    const body = readLesson(lesson);
    if (!body?.trim()) throw new Error("Missing lesson: " + slug);
    return [slug, body];
  }),
);
export const version = createHash("sha256")
  .update(JSON.stringify({ books, bodies }))
  .digest("hex");
export const bundle = { books, bodies, version };
