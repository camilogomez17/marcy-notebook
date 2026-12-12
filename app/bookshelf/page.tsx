import Image from "next/image";
import MatrixRain from "@/components/MatrixRain";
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
    <main className="relative isolate min-h-[100dvh] overflow-hidden bg-neutral-950 p-3 text-white sm:p-10">
      <MatrixRain />
      <section className="mx-auto min-h-[70vh] max-w-5xl overflow-hidden rounded-2xl border border-white/20 bg-neutral-950/85 shadow-2xl backdrop-blur-xl">
      <header className="flex items-center gap-3 border-b border-white/10 bg-white/10 px-4 py-3"><Link href="/" aria-label="Return to desktop" className="grid h-7 w-7 place-items-center rounded-full bg-red-400 text-black hover:bg-red-300">×</Link><span aria-hidden="true" className="h-3 w-3 rounded-full bg-yellow-400"/><span aria-hidden="true" className="h-3 w-3 rounded-full bg-green-400"/><h1 className="ml-2 text-sm font-semibold">Bookshelf</h1><Link href="/" className="ml-auto text-xs text-neutral-300 hover:text-white">Desktop</Link></header>
      <div className="p-4 sm:p-8">
      <Suspense fallback={<><SearchForm query="" /><BookGrid /></>}>
        <BookshelfContent searchParams={searchParams} />
      </Suspense>
      </div></section>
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
    <form action="/bookshelf" role="search" className="mb-6 flex w-full flex-wrap gap-2">
      <label htmlFor="book-search" className="sr-only">Search study content</label>
      <input id="book-search" name="q" type="search" defaultValue={query} placeholder="Search books, topics, and content" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
      <button type="submit" className="rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/20">Search</button>
      {query && <Link href="/bookshelf" className="px-2 py-2 underline">Clear</Link>}
    </form>
  );
}

function BookGrid() {
  return (
    <nav className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-6" aria-label="Curriculum books">
      {books.filter((book) => book.pages.length > 0).map((book) => {
        const setup = book.slug.match(/^environment-set-up-(python|javascript)$/);
        const logo = logos[setup?.[1] ?? book.slug];
        return (
          <Link className="group flex min-w-0 flex-col items-center gap-3 rounded-xl p-3 text-center hover:bg-white/10" key={book.slug} href={`/books/${book.slug}`} aria-label={book.title}>
            <span className={`relative grid h-20 w-20 place-items-center rounded-2xl border border-white/20 shadow-lg sm:h-24 sm:w-24 ${setup?.[1] === "javascript" || book.slug === "javascript" ? "bg-yellow-100" : "bg-blue-100"}`}>
              {logo ? <Image src={logo} alt="" width={48} height={48} unoptimized /> : <span className="text-3xl text-blue-900">▤</span>}
              {setup && <span className="absolute bottom-1 right-1 rounded-md bg-neutral-800 px-1 text-xs text-white">Setup</span>}
            </span><h2 className="text-xs font-medium sm:text-sm">{book.title}</h2>
          </Link>
        );
      })}
    </nav>
  );
}
