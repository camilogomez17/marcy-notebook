import Link from "next/link";
import MatrixRain from "./MatrixRain";
import { books } from "@/lib/curriculum";
import styles from "./workbench.module.css";

export const library = books.filter((book) => book.pages.length);
const tabs = [
  { href: "/", name: "main.py", icon: "Py" },
  { href: "/bookshelf", name: "Bookshelf", icon: "≡" },
];

export function Workbench({
  shelf = false,
  children,
}: {
  shelf?: boolean;
  children: React.ReactNode;
}) {
  const active = tabs[Number(shelf)];
  return (
    <main className={styles.frame}>
      <MatrixRain />
      <div className={styles.window}>
        <header>
          <strong>Marcy Notebook</strong>
          <span>{active.name}</span>
        </header>
        <aside>
          <h2>Explorer</h2>
          <details open>
            <summary>Marcy Notebook</summary>
            <Link href="/" aria-current={!shelf ? "page" : undefined}>
              main.py
            </Link>
            <Link href="/bookshelf" aria-current={shelf ? "page" : undefined}>
              Bookshelf
            </Link>
            {library.map((book) => (
              <Link
                key={book.slug}
                href={"/books/" + book.slug}
                title={book.title}
              >
                {book.title}
              </Link>
            ))}
          </details>
        </aside>
        <section className={styles.pane}>
          <nav aria-label="Open files">
            {tabs.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={tab === active ? "page" : undefined}
              >
                <b aria-hidden="true">{tab.icon}</b>
                {tab.name}
              </Link>
            ))}
          </nav>
          <h1>
            marcy-notebook <span>›</span> {active.name}
          </h1>
          {children}
        </section>
        <footer>
          <span>Marcy Notebook</span>
          <span>
            UTF-8　 {shelf ? library.length + " books" : "Spaces: 4　 Python"}
          </span>
        </footer>
      </div>
    </main>
  );
}
