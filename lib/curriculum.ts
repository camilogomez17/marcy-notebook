import { readFileSync } from "node:fs";
import path from "node:path";

export const source = "https://marcylabschool.gitbook.io/swe/";
const contentDirectory = path.join(process.cwd(), "content");

export type Topic = {
  title: string;
  slug: string;
  sourceUrl: string;
  children: Topic[];
};

const index = readFileSync(path.join(contentDirectory, "index.txt"), "utf8");
export const tracks: { title: string; topics: Topic[] }[] = [];
export const lessons = new Map<string, Topic>();
let stack: { depth: number; topic: Topic }[] = [];

for (const line of index.split("\n")) {
  const heading = line.match(/^## (.+)$/);
  if (heading) {
    tracks.push({ title: heading[1].trim(), topics: [] });
    stack = [];
    continue;
  }

  const entry = line.match(/^(\s*)- \[(.+)\]\((\S+)\)\s*$/);
  const track = tracks.at(-1);
  if (!entry || !track || !entry[3].startsWith(source)) continue;

  const [, indent, title, sourceUrl] = entry;
  const slug = sourceUrl.slice(source.length).replace(/\.md$/, "");
  if (!/^[\w-]+(?:\/[\w-]+)*$/.test(slug) && !slug.endsWith("/llms.txt")) continue;

  const topic: Topic = { title, slug, sourceUrl, children: [] };
  while (stack.length && stack.at(-1)!.depth >= indent.length) stack.pop();
  (stack.at(-1)?.topic.children ?? track.topics).push(topic);
  stack.push({ depth: indent.length, topic });
  if (sourceUrl.endsWith(".md")) lessons.set(slug, topic);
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
