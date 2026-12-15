import Link from "next/link";
import MatrixRain from "@/components/MatrixRain";
import { sections } from "@/lib/sections";

const study = sections.map(({ slug, title }) => ({
  name: slug === "videos" ? "Tapes" : title,
  href: "/" + slug,
}));

const tools = [
  { name: "GitHub", href: "https://github.com/repos?q=owner%3A%40me" },
  { name: "Marcy LMS", href: "https://mls-lms.vercel.app/dashboard" },
  { name: "GitBook", href: "https://marcylabschool.gitbook.io/swe" },
  { name: "Calendar", href: "https://calendar.google.com/calendar/u/0/r" },
];

function group(variable: string, items: typeof study) {
  return [
    { text: variable + " = [", content: <><span style={{color:"#9cdcfe"}}>{variable}</span> = [</> },
    ...items.map(({ name, href }) => ({
      text: `    "${name}",`,
      content: <>
        {"    "}
        {href.startsWith("/") ? (
          <Link href={href}>&quot;{name}&quot;</Link>
        ) : (
          <a href={href} target="_blank" rel="noopener noreferrer">&quot;{name}&quot;</a>
        )}
        ,
      </>,
    })),
    { text: "]", content: "]" },
  ];
}

const lines = [
  ...group("notebook", study),
  { text: "", content: null },
  ...group("resources", tools),
];

const timedLines = lines.map((line, index) => ({
  ...line,
  start: lines.slice(0, index).reduce((ms, prev) => ms + prev.text.length * 12, 0),
}));

export default function Home() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center bg-black p-3 font-mono">
      <MatrixRain />
      <nav aria-label="Marcy Notebook" className="editor">
        <h1><span>main.py</span></h1>
        {timedLines.map(({ text, content, start }, index) => {
          return (
            <div className="line" key={index}>
              <span aria-hidden="true">{index + 1}</span>
              <code style={text ? {
                animation: `typeLine ${text.length * 12}ms steps(${text.length}) ${start}ms backwards`,
              } : undefined}>{content}</code>
            </div>
          );
        })}
      </nav>
      <style>{`
        .editor {
          width: min(100%, 36rem);
          background: #11151b;
          border: 1px solid #343b46;
          color: #e0e6ee;
          font-size: clamp(15px, 2vw, 18px);
          padding-bottom: 1em;
        }
        .editor h1 { background: #090c10; margin-bottom: 1em; }
        .editor h1 span {
          display: inline-block;
          border-top: 2px solid #78bfff;
          background: #11151b;
          padding: .6em 1.6em;
          font-size: .85em;
        }
        .editor .line { display: flex; align-items: center; line-height: clamp(36px, 5.7dvh, 46px); }
        .editor .line:has(a):is(:hover, :focus-within) { background: #1d2733; }
        .editor .line > span {
          color: #8895a7;
          width: 4ch;
          margin-right: 2ch;
          padding-right: 1ch;
          border-right: 1px solid #29313c;
          text-align: right;
          user-select: none;
        }
        .editor code { font: inherit; white-space: pre; }
        .editor a { display: inline-block; color: #eab18e; text-decoration: underline; text-underline-offset: .3em; text-decoration-color: #966c56; }
        .editor a:is(:hover, :focus-visible) { color: white; text-decoration-color: currentColor; }
        .editor .line:last-child code::after { content: ""; border-right: 2px solid #78bfff; }
        @keyframes typeLine {
          from { clip-path: inset(0 100% 0 0); }
          to { clip-path: inset(0); }
        }
        .editor:focus-within code { animation: none !important; }
        @media (prefers-reduced-motion: reduce) {
          .editor code { animation: none !important; }
          main:has(.editor) canvas { display: none; }
        }
      `}</style>
    </main>
  );
}
