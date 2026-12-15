import BookLesson from "@/components/book-lesson";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { books, lessons, readLesson } from "@/lib/curriculum";

type Props = PageProps<"/learn/[...slug]">;

export function generateStaticParams() {
  return Array.from(lessons.keys(), (slug) => ({ slug: slug.split("/") }));
}

export default function LessonPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="reader" role="status">
          Loading lesson…
        </main>
      }
    >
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
  return (
    <BookLesson
      book={book}
      index={index}
      markdown={markdown}
      lessons={lessons}
    />
  );
}
