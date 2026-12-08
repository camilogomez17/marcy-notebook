import Image from "next/image";
import Link from "next/link";
import { books } from "@/lib/curriculum";

const logos: Record<string, string> = {
  python: "/book-logos/python.svg",
  javascript: "/book-logos/javascript.svg",
};

export default function Home() {
  return (
    <main className="catalog bookshelf">
      <h1>Marcy Labs Books</h1>
      <nav className="book-row" aria-label="Curriculum books">
        {books.filter((book) => book.pages.length > 0).map((book) => (
          <Link className="book-cover" key={book.slug} href={`/books/${book.slug}`}>
            {logos[book.slug] ? (
              <Image src={logos[book.slug]} alt={book.title} width={128} height={128} unoptimized />
            ) : <h2>{book.title}</h2>}
          </Link>
        ))}
      </nav>
    </main>
  );
}
