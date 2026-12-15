import ReaderHeader from "@/components/reader-header";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PagedLesson from "@/components/paged-lesson";
import { books, lessonHref, type Topic } from "@/lib/curriculum";

type Node = { page: Topic; index: number; children: Node[] };

function makeTree(pages: Topic[], offset = 0) {
  const roots: Node[] = [];
  const stack: Node[] = [];
  pages.forEach((page, index) => {
    const node: Node = { page, index: offset + index, children: [] };
    while (stack.length && !page.slug.startsWith(stack[stack.length - 1].page.slug + "/")) stack.pop();
    (stack[stack.length - 1]?.children ?? roots).push(node);
    stack.push(node);
  });
  return roots;
}

function ContentsTree({ nodes }: { nodes: Node[] }) {
  return (
    <ul className="contents-tree">
      {nodes.map(({ page, index, children }) => (
        <li key={page.slug} id={`page-${index + 1}`}>
          {children.length ? (
            <details open>
              <summary>{page.title}</summary>
              <Link className="section-intro" href={lessonHref(page.slug)} prefetch={false}>[{index + 1}] Read section</Link>
              <ContentsTree nodes={children} />
            </details>
          ) : (
            <Link href={lessonHref(page.slug)} prefetch={false}>[{index + 1}] {page.title}</Link>
          )}
        </li>
      ))}
    </ul>
  );
}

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
  if (!book || !book.pages.length) notFound();

  return (
    <main className="reader book-reader">
      <ReaderHeader slug={book.slug} />
      <PagedLesson key={book.slug} book={book.title} totalPages={book.pages.length} next={lessonHref(book.pages[0].slug)}>
        {book.sections.length ? (
          book.sections.map(({ title, start }, index) => (
            <article className="contents-article contents-part" key={title}>
              {index === 0 && <h1>Table of Contents</h1>}
              <h2>{title}</h2>
              <nav className="contents-navigation" aria-label={title}>
                <ContentsTree nodes={makeTree(book.pages.slice(start, book.sections[index + 1]?.start), start)} />
              </nav>
            </article>
          ))
        ) : (
          <article className="contents-article">
            <h1>Table of Contents</h1>
            <nav className="contents-navigation" aria-label={book.title + " contents"}>
              <ContentsTree nodes={makeTree(book.pages)} />
            </nav>
          </article>
        )}
      </PagedLesson>
    </main>
  );
}

