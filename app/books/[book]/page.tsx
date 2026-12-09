import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PagedLesson from "@/components/paged-lesson";
import { books, lessonHref } from "@/lib/curriculum";

export function generateStaticParams() {
  return books.map(({ slug }) => ({ book: slug }));
}

type Props = PageProps<"/books/[book]">;

export default function BookContents({ params }: Props) {
  return (
    <Suspense fallback={<main className="catalog" role="status">Loading contents…</main>}>
      <Contents params={params} />
    </Suspense>
  );
}

async function Contents({ params }: Pick<Props, "params">) {
  const { book: slug } = await params;
  const book = books.find((entry) => entry.slug === slug);
  const first = book?.pages[0];
  if (!book || !first) notFound();

  return (
    <main className="reader book-reader">
      <header className="book-page-header">
        <div className="book-page-links">
          <Link href="/">← Bookshelf</Link>
        </div>
      </header>
      <PagedLesson key={book.slug} book={book.title} totalPages={book.pages.length} next={lessonHref(first.slug)}>
        <article className="markdown">
          <h1>Table of Contents</h1>
          <ol className="book-contents" aria-label={`${book.title} pages`}>
            {book.pages.map((page, index) => (
              <li key={page.slug} id={`page-${index + 1}`}>
                <Link href={lessonHref(page.slug)} prefetch={false}>
                  <span className="book-page-number">{index + 1}</span>
                  <span>{page.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        </article>
      </PagedLesson>
    </main>
  );
}
