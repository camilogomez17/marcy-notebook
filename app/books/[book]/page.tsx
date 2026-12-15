import Table from "@/components/book-contents";

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { books } from "@/lib/curriculum";

export function generateStaticParams() {
  return books.map(({ slug }) => ({ book: slug }));
}

type Props = PageProps<"/books/[book]">;

export default function BookContents({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="catalog" role="status">
          Loading contents…
        </main>
      }
    >
      <Contents params={params} />
    </Suspense>
  );
}

async function Contents({ params }: Pick<Props, "params">) {
  const { book: slug } = await params;
  const book = books.find((entry) => entry.slug === slug);
  if (!book || !book.pages.length) notFound();

  return <Table book={book} />;
}
