import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { books, readLesson, lessonHref } from "@/lib/curriculum";

const logos: Record<string, string> = {
  python: "/book-logos/python.svg",
  javascript: "/book-logos/javascript.svg",
};

type SearchParams = Promise<{ q?: string | string[] }>;

export default function Bookshelf({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="catalog bookshelf">
      <h1>Bookshelf</h1>
      <Suspense fallback={<><SearchForm query="" /><BookGrid /></>}>
        <BookshelfContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function BookshelfContent({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = query ? books.flatMap(book => book.pages.flatMap(page => {
    const body = readLesson(page) ?? "";
    const haystack = `${book.title} ${page.title} ${body}`.toLowerCase();
    return terms.every(term => haystack.includes(term)) ? [{ book, page }] : [];
  })) : [];
  return (
    <>
      <SearchForm query={query} />
      {query ? <section className="mx-auto mt-6 w-full max-w-2xl text-left">
        <h2 className="mb-3 font-semibold">{matches.length} matching lessons</h2>
        {matches.length === 0 && <p>No results. Try another keyword.</p>}
        <ul>{matches.map(({ book, page }) => <li key={book.slug + "/" + page.slug} className="border-b border-neutral-700 py-3">
          <Link href={lessonHref(page.slug)} className="block hover:underline">{page.title}<span className="block text-sm text-neutral-400">{book.title}</span></Link>
        </li>)}</ul>
      </section> : <BookGrid />}
    </>
  );
}

function SearchForm({ query }: { query: string }) {
  return (
    <form action="/bookshelf" role="search" className="mx-auto mt-6 flex w-full max-w-xl flex-wrap gap-2">
      <label htmlFor="book-search" className="sr-only">Search study content</label>
      <input id="book-search" name="q" type="search" defaultValue={query} placeholder="Search books, topics, and content" className="min-w-0 flex-1 rounded border border-neutral-500 bg-neutral-900 px-3 py-2" />
      <button type="submit" className="rounded border border-neutral-500 px-4 py-2">Search</button>
      {query && <Link href="/bookshelf" className="px-2 py-2 underline">Clear</Link>}
    </form>
  );
}

function BookGrid() {
  return (
    <nav className="book-row" aria-label="Curriculum books">
      {books.filter((book) => book.pages.length > 0).map((book) => {
        const setup = book.slug.match(/^environment-set-up-(python|javascript)$/);
        const logo = logos[setup?.[1] ?? book.slug];
        return (
          <Link className={`book-cover${setup ? " setup-cover" : ""}`} key={book.slug} href={`/books/${book.slug}`} aria-label={book.title}>
            {logo && <Image src={logo} alt="" width={128} height={128} unoptimized />}
            {setup ? <h2>Environment Set Up</h2> : !logo && <h2>{book.title}</h2>}
          </Link>
        );
      })}
    </nav>
  );
}
