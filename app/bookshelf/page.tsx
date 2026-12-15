import { Suspense } from "react";
import Terminal from "@/components/terminal";
import { books, lessonHref, readLesson } from "@/lib/curriculum";

type Props = { searchParams: Promise<{ q?: string | string[] }> };
export const metadata = { title: "Bookshelf" };

const catalog = books
  .filter((book) => book.pages.length)
  .map((book) => ({
    title: book.title,
    href: "/books/" + book.slug,
    detail: book.pages.length + " lessons",
  }));

async function searchIndex() {
  "use cache";
  return books.flatMap((book) =>
    book.pages.map((page) => ({
      title: page.title,
      href: lessonHref(page.slug),
      detail: book.title,
      text: [book.title, page.title, readLesson(page)].join(" ").toLowerCase(),
    })),
  );
}

export default function Bookshelf(props: Props) {
  return (
    <Suspense fallback={<Terminal shelf rows={catalog} />}>
      <Catalog {...props} />
    </Suspense>
  );
}

async function Catalog({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  if (!query) return <Terminal shelf rows={catalog} />;
  const terms = query.toLowerCase().split(/\s+/);
  const rows = (await searchIndex())
    .filter((row) => terms.every((term) => row.text.includes(term)))
    .map(({ title, href, detail }) => ({ title, href, detail }));
  return <Terminal key={query} shelf query={query} rows={rows} />;
}
