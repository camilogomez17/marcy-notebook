import Link from "next/link";
import { notFound } from "next/navigation";
import ReadingLayout from "@/components/reading-layout";
import LessonMarkdown from "@/components/lesson-markdown";
import { lessonHref, lessons, readLesson } from "@/lib/curriculum";

type Props = PageProps<"/learn/[...slug]">;

export function generateStaticParams() {
  return Array.from(lessons.keys(), (slug) => ({ slug: slug.split("/") }));
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const lesson = lessons.get(slug.join("/"));
  if (!lesson) notFound();

  const markdown = readLesson(lesson);
  const allLessons = Array.from(lessons.values());
  const index = allLessons.indexOf(lesson);
  const previous = allLessons[index - 1];
  const next = allLessons[index + 1];

  return (
    <main className="reader">
      <Link className="back" href="/">← All lessons</Link>
      <ReadingLayout>
        <article className="markdown">
          <h1>{lesson.title}</h1>
          {markdown === null ? (
            <p>This lesson is missing from the local download. <a href={lesson.sourceUrl}>Open the source Markdown</a>.</p>
          ) : <LessonMarkdown lesson={lesson} markdown={markdown} />}
        </article>
        <nav className="lesson-navigation" aria-label="Adjacent lessons">
          {previous && <Link href={lessonHref(previous.slug)}>← {previous.title}</Link>}
          {next && <Link href={lessonHref(next.slug)}>{next.title} →</Link>}
        </nav>
      </ReadingLayout>
    </main>
  );
}
