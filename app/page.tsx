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
        {books.filter((book) => book.pages.length > 0).map((book) => {
          const setup = book.slug.match(/^environment set up \((python|javascript)\)$/);
          const logo = logos[setup?.[1] ?? book.slug];
          return (
            <Link className={`book-cover${setup ? " setup-cover" : ""}`} key={book.slug} href={`/books/${book.slug}`} aria-label={book.title}>
              {logo && <Image src={logo} alt="" width={128} height={128} unoptimized />}
              {setup ? <h2>Environment Set Up</h2> : !logo && <h2>{book.title}</h2>}
            </Link>
          );
        })}
      </nav>
    </main>
  );
}
