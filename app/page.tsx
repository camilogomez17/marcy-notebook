import Link from "next/link";
import { books } from "@/lib/curriculum";

export default function Home() {
  return (
    <main className="catalog bookshelf">
      <h1>Marcy Labs Books</h1>
      <nav className="book-row" aria-label="Curriculum books">
        {books.filter((book) => book.pages.length > 0).map((book) => (
          <Link className="book-cover" key={book.slug} href={`/books/${book.slug}`}>
            <h2>{book.title}</h2>
          </Link>
        ))}
      </nav>
    </main>
  );
}
