import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import LessonMarkdown from "@/components/lesson-markdown";
import PagedLesson from "@/components/paged-lesson";
import { books, lessonHref, lessons, readLesson } from "@/lib/curriculum";

type Props = PageProps<"/learn/[...slug]">;

export function generateStaticParams() {
  return Array.from(lessons.keys(), (slug) => ({ slug: slug.split("/") }));
}

export default function LessonPage({ params }: Props) {
  return (
    <Suspense fallback={<main className="reader" role="status">Loading lesson…</main>}>
      <Lesson params={params} />
    </Suspense>
  );
}

async function Lesson({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const lesson = lessons.get(slug.join("/"));
  if (!lesson) notFound();

  const markdown = readLesson(lesson);
  const book = books.find(({ pages }) => pages.includes(lesson));
  if (!book) notFound();

  const index = book.pages.indexOf(lesson);
  const previous = book.pages[index - 1];
  const next = book.pages[index + 1];

  return (
    <main className="reader book-reader">
      <header className="book-page-header">
        <div className="book-page-links">
          <Link href="/bookshelf">← Bookshelf</Link>
          <Link href={`/books/${book.slug}#page-${index + 1}`}>Contents</Link>
        </div>
      </header>
      <PagedLesson
        key={lesson.slug}
        book={book.title}
        page={index + 1}
        totalPages={book.pages.length}
        previous={previous ? lessonHref(previous.slug) : `/books/${book.slug}`}
        next={next ? lessonHref(next.slug) : undefined}
      >
        <article className="markdown">
          <h1>{lesson.title}</h1>
          {markdown === null ? (
            <p>
              This lesson is unavailable.
              {lesson.sourceUrl && <> <a href={lesson.sourceUrl}>Open the source Markdown</a>.</>}
            </p>
          ) : <LessonMarkdown lesson={lesson} markdown={markdown} />}
        </article>
      </PagedLesson>
    </main>
  );
}
