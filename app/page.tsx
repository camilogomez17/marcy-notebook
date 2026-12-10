import Link from "next/link";
import { sections } from "@/lib/sections";

export default function Home() {
  return (
    <main className="catalog section-menu">
      <h1>Study menu</h1>
      <nav aria-label="Study sections">
        <ul className="section-grid">
          {sections.map(({ slug, title, description }) => (
            <li key={slug}>
              <Link className="section-card" href={`/${slug}`}>
                <span className="section-card-title">{title}</span>
                <span className="section-card-arrow" aria-hidden="true">↗</span>
                <span className="section-card-description">{description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
