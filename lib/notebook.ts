import type { books } from "./curriculum";
export type Book = (typeof books)[number];
export type Bundle = {
  version: string;
  books: Book[];
  bodies: Record<string, string>;
};
export const source = "https://marcylabschool.gitbook.io/swe/";
export const lessonHref = (slug: string) => "/learn/" + slug;
export function shelfRows(data: Bundle, query: string) {
  if (!query)
    return data.books
      .filter((book) => book.pages.length)
      .map((book) => ({
        title: book.title,
        href: "/books/" + book.slug,
        detail: book.pages.length + " lessons",
      }));
  const words = query.toLowerCase().split(/\s+/);
  return data.books.flatMap((book) =>
    book.pages
      .filter((page) => {
        const text = [book.title, page.title, data.bodies[page.slug]]
          .join(" ")
          .toLowerCase();
        return words.every((word) => text.includes(word));
      })
      .map((page) => ({
        title: page.title,
        href: lessonHref(page.slug),
        detail: book.title,
      })),
  );
}
