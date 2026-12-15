import { readFileSync } from "node:fs";
import path from "node:path";

export const source = "https://marcylabschool.gitbook.io/swe/";
const contentDirectory = path.join(process.cwd(), "content");

export type Topic = {
  title: string;
  slug: string;
  sourceUrl?: string;
};

const index = readFileSync(path.join(contentDirectory, "index.txt"), "utf8");
type ContentsSection = { title: string; start: number };
export const books: { title: string; slug: string; pages: Topic[]; sections: ContentsSection[] }[] = [];
export const lessons = new Map<string, Topic>();

for (const line of index.split("\n")) {
  const heading = line.match(/^## (.+)$/);
  if (heading) {
    const title = heading[1].trim();
    books.push({ title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""), pages: [], sections: [] });
    continue;
  }

  const track = books.at(-1);
  const section = line.match(/^### (.+)$/);
  if (section && track) {
    track.sections.push({ title: section[1].trim(), start: track.pages.length });
    continue;
  }

  const entry = line.match(/^\s*- \[(.+)\]\((\S+)\)\s*$/);
  if (!entry || !track) continue;

  const [, originalTitle, link] = entry;
  const title = originalTitle.replace(/^(?:mod(?:ule)?\s+\d+\s*[-:–—]|\d+(?:\.\d+)*\.?)\s+/i, "") || originalTitle;
  if (!link.endsWith(".md")) continue;
  const sourceUrl = link.startsWith(source) ? link : undefined;
  const slug = link.slice(sourceUrl ? source.length : 0, -3);
  if (!sourceUrl && !slug.startsWith(track.slug + "/")) continue;
  if (!/^[\w-]+(?:\/[\w-]+)*$/.test(slug)) continue;

  const topic: Topic = { title, slug, sourceUrl };
  lessons.set(slug, topic);
  track.pages.push(topic);
}

export function lessonHref(slug: string) {
  return "/learn/" + slug;
}

export function readLesson(lesson: Topic) {
  try {
    return readFileSync(path.join(contentDirectory, "lessons", lesson.slug + ".md"), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return null;
  }
}

