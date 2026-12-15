import Link from "next/link";
import { Workbench } from "@/components/workbench";
import styles from "@/components/workbench.module.css";

const links = [
  ["Bookshelf", "/bookshelf"],
  ["GitHub", "https://github.com/repos?q=owner%3A%40me"],
  ["Marcy LMS", "https://mls-lms.vercel.app/dashboard"],
  ["GitBook", "https://marcylabschool.gitbook.io/swe"],
  ["Calendar", "https://calendar.google.com/calendar/u/0/r"],
] as const;

export default function Home() {
  return (
    <Workbench>
      <div className={styles.code}>
        <code>
          <i># Open a resource</i>
        </code>
        <code>
          <span>workspace</span> = <b>{"["}</b>
        </code>
        {links.map(([name, url], index) => (
          <code key={name} style={{ animationDelay: (index + 2) * 150 + "ms" }}>
            {"    "}
            {url === "/bookshelf" ? (
              <Link href={url}>&quot;{name}&quot;</Link>
            ) : (
              <a href={url} target="_blank" rel="noopener noreferrer">
                &quot;{name}&quot;
              </a>
            )}
            ,
          </code>
        ))}
        <code>
          <b>{"]"}</b>
        </code>
      </div>
    </Workbench>
  );
}
