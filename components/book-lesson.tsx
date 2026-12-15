import PagedLesson from "./paged-lesson";
import LessonMarkdown from "./lesson-markdown";
import { lessonHref, type Book } from "@/lib/notebook";
export default function BookLesson({
  book,
  index,
  markdown,
  lessons,
}: {
  book: Book;
  index: number;
  markdown: string | null;
  lessons: { has(slug: string): boolean };
}) {
  const lesson = book.pages[index];
  const previous = book.pages[index - 1];
  const next = book.pages[index + 1];

  return (
    <main className="reader book-reader">
      <PagedLesson
        slug={book.slug}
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
              {lesson.sourceUrl && (
                <>
                  {" "}
                  <a href={lesson.sourceUrl}>Open the source Markdown</a>.
                </>
              )}
            </p>
          ) : (
            <LessonMarkdown
              lessons={lessons}
              lesson={lesson}
              markdown={markdown}
            />
          )}
        </article>
      </PagedLesson>
    </main>
  );
}
