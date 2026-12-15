import Link from "next/link";
import PagedLesson from "./paged-lesson";
import { lessonHref, type Book } from "@/lib/notebook";
import type { Topic } from "@/lib/curriculum";
type Node = { page: Topic; index: number; children: Node[] };

function makeTree(pages: Topic[], offset = 0) {
  const roots: Node[] = [];
  const stack: Node[] = [];
  pages.forEach((page, index) => {
    const node: Node = { page, index: offset + index, children: [] };
    while (
      stack.length &&
      !page.slug.startsWith(stack[stack.length - 1].page.slug + "/")
    )
      stack.pop();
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
              <Link
                className="section-intro"
                href={lessonHref(page.slug)}
                prefetch={false}
              >
                [{index + 1}] Read section
              </Link>
              <ContentsTree nodes={children} />
            </details>
          ) : (
            <Link href={lessonHref(page.slug)} prefetch={false}>
              [{index + 1}] {page.title}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function BookContents({ book }: { book: Book }) {
  return (
    <main className="reader book-reader">
      <PagedLesson
        slug={book.slug}
        key={book.slug}
        book={book.title}
        totalPages={book.pages.length}
        next={lessonHref(book.pages[0].slug)}
      >
        {book.sections.length ? (
          book.sections.map(({ title, start }, index) => (
            <article className="contents-article contents-part" key={title}>
              {index === 0 && <h1>Table of Contents</h1>}
              <h2>{title}</h2>
              <nav className="contents-navigation" aria-label={title}>
                <ContentsTree
                  nodes={makeTree(
                    book.pages.slice(start, book.sections[index + 1]?.start),
                    start,
                  )}
                />
              </nav>
            </article>
          ))
        ) : (
          <article className="contents-article">
            <h1>Table of Contents</h1>
            <nav
              className="contents-navigation"
              aria-label={book.title + " contents"}
            >
              <ContentsTree nodes={makeTree(book.pages)} />
            </nav>
          </article>
        )}
      </PagedLesson>
    </main>
  );
}
