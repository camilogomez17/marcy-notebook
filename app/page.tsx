import Link from "next/link";
import { lessonHref, lessons, tracks, type Topic } from "@/lib/curriculum";

function TopicLink({ topic }: { topic: Topic }) {
  return lessons.has(topic.slug)
    ? <Link href={lessonHref(topic.slug)}>{topic.title}</Link>
    : <span>{topic.title}</span>;
}

function TopicList({ topics }: { topics: Topic[] }) {
  return (
    <ul>
      {topics.map((topic) => (
        <li key={topic.slug}>
          {topic.children.length ? (
            <details>
              <summary>{topic.title}</summary>
              {lessons.has(topic.slug) && (
                <Link className="module-introduction" href={lessonHref(topic.slug)}>
                  Module introduction
                </Link>
              )}
              <TopicList topics={topic.children} />
            </details>
          ) : <TopicLink topic={topic} />}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="catalog">
      <h1>Curriculum</h1>
      <p className="subtitle">Marcy Lab School · Software Engineering</p>
      <nav className="tracks" aria-label="Curriculum">
        {tracks.map((track) => (
          <section key={track.title}>
            <h2>{track.title}</h2>
            <TopicList topics={track.topics} />
          </section>
        ))}
      </nav>
    </main>
  );
}
