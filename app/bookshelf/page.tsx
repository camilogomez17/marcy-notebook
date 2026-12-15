import Link from "next/link";
import { Suspense } from "react";
import { Workbench, library } from "@/components/workbench";
import styles from "@/components/workbench.module.css";
import { lessonHref, readLesson } from "@/lib/curriculum";

type Props = { searchParams: Promise<{ q?: string | string[] }> };
export const metadata = { title: "Bookshelf" };

export default function Bookshelf(props: Props) {
  return (
    <Workbench shelf>
      <div className={styles.shelf}>
        <Suspense fallback={<p>Opening Bookshelf…</p>}>
          <Catalog {...props} />
        </Suspense>
      </div>
    </Workbench>
  );
}

async function Catalog({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const terms = query.toLowerCase().split(/\s+/);
  const rows = query
    ? library.flatMap((book) =>
        book.pages
          .filter((page) => {
            const text = [book.title, page.title, readLesson(page)]
              .join(" ")
              .toLowerCase();
            return terms.every((term) => text.includes(term));
          })
          .map((page) => ({
            title: page.title,
            href: lessonHref(page.slug),
            detail: book.title,
          })),
      )
    : library.map((book) => ({
        title: book.title,
        href: "/books/" + book.slug,
        detail: book.pages.length + " lessons",
      }));
  return (
    <>
      <form action="/bookshelf" role="search">
        <input
          type="search"
          key={query}
          name="q"
          aria-label="Search books and lessons"
          defaultValue={query}
          placeholder="Search books and lesson text"
        />
        <button>Search</button>
        {query && <Link href="/bookshelf">Clear</Link>}
      </form>
      <h2>
        {query ? "Matching lessons" : "Curriculum"} ({rows.length})
      </h2>
      {!rows.length && <p>No results. Try a different keyword.</p>}
      <ul>
        {rows.map(({ title, href, detail }) => (
          <li key={href}>
            <Link href={href}>
              <span>{title}</span>
              <small>{detail}</small>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
