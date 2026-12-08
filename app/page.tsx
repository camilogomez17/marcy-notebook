import Link from "next/link";
import { books, lessonHref } from "@/lib/curriculum";

export default function Home() {
  return (
    <main className="catalog">
      <h1>Marcy Labs Notebook</h1>
      <p className="subtitle">Marcy Lab School · Software Engineering</p>
      <nav className="tracks" aria-label="Curriculum books">
        {books.map((book) => {
          const first = book.pages[0];
          if (!first) return null;

          return (
            <section key={book.slug}>
              <h2><Link href={lessonHref(first.slug)}>{book.title}</Link></h2>
              <p>{book.pages.length} pages</p>
              <div className="book-page-links">
                <Link href={lessonHref(first.slug)}>Open {book.title} →</Link>
                <Link href={`/books/${book.slug}`} aria-label={`${book.title} contents`}>Contents</Link>
              </div>
            </section>
          );
        })}
      </nav>
    </main>
  );
}
