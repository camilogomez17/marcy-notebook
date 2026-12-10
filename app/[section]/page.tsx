import { notFound } from "next/navigation";
import { Suspense } from "react";
import { studySections } from "@/lib/sections";

export function generateStaticParams() {
  return studySections.map(({ slug }) => ({ section: slug }));
}

export default function StudySection({ params }: PageProps<"/[section]">) {
  return (
    <Suspense fallback={<main className="catalog" role="status">Loading section…</main>}>
      <SectionContent params={params} />
    </Suspense>
  );
}

async function SectionContent({ params }: Pick<PageProps<"/[section]">, "params">) {
  const { section: slug } = await params;
  const section = studySections.find((entry) => entry.slug === slug);
  if (!section) notFound();

  return (
    <main className="catalog section-menu">
      <h1>{section.title}</h1>
      <p className="section-empty">No {section.slug} have been added yet.</p>
    </main>
  );
}
