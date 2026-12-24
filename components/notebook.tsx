"use client";

import { useEffect, useState, type ReactNode, type MouseEvent } from "react";
import { loadNotebook } from "@/lib/local-cache";
import { shelfRows, type Bundle } from "@/lib/notebook";
import { Navigation } from "./navigation";
import Home from "./home";
import Terminal from "./terminal";
import BookContents from "./book-contents";
import BookLesson from "./book-lesson";
import PythonGame from "./python-game";
import StudyFeed from "./study-feed";

function screen(data: Bundle, url: URL) {
  const path = url.pathname;
  if (path === "/") return <Home />;
  if (path === "/game") return <PythonGame />;
  if (path === "/reels") return <StudyFeed />;
  if (path === "/bookshelf") {
    const query = url.searchParams.get("q")?.trim() ?? "";
    return (
      <Terminal key={query} shelf query={query} rows={shelfRows(data, query)} />
    );
  }
  for (const book of data.books) {
    if (path === "/books/" + book.slug) return <BookContents book={book} />;
    const index = book.pages.findIndex(
      (page) => path === "/learn/" + page.slug,
    );
    if (index >= 0)
      return (
        <BookLesson
          book={book}
          index={index}
          markdown={data.bodies[book.pages[index].slug]}
          lessons={new Set(Object.keys(data.bodies))}
        />
      );
  }
  return null;
}

export default function Notebook({
  version,
  children,
}: {
  version: string;
  children: ReactNode;
}) {
  const [data, setData] = useState<Bundle>();
  const [view, setView] = useState<ReactNode>(null);
  const [status, setStatus] = useState(["[ .. ] Loading Bookshelf"]);
  useEffect(() => {
    let active = true;
    loadNotebook(version)
      .then(({ data, saved }) => {
        if (!active) return;
        setData(data);
        const total = data.books.reduce((sum, b) => sum + b.pages.length, 0);
        setStatus([
          saved
            ? "[ OK ] Bookshelf cached"
            : "[ RAM ] Local storage unavailable",
          `[ OK ] Lessons available: ${total}/${total}`,
          data.version === version
            ? "[ OK ] Offline reading ready in this tab"
            : "[ OK ] Using previous offline copy",
        ]);
      })
      .catch(() => {
        if (active)
          setStatus(["[ !! ] Offline copy unavailable · online mode"]);
      });
    return () => {
      active = false;
    };
  }, [version]);

  useEffect(() => {
    if (!data) return;
    function back() {
      if (data) setView(screen(data, new URL(location.href)));
    }
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [data]);

  function open(href: string) {
    if (!data) return false;
    const url = new URL(href, location.href);
    if (url.origin !== location.origin) return false;
    const next = screen(data, url);
    if (!next) return false;
    if (
      url.pathname === location.pathname &&
      url.search === location.search &&
      url.hash
    ) {
      location.hash = url.hash;
      return true;
    }
    history.pushState(null, "", url);
    setView(next);
    window.scrollTo(0, 0);
    return true;
  }
  function intercept(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const anchor =
      event.target instanceof Element ? event.target.closest("a") : null;
    if (
      !anchor ||
      anchor.target ||
      anchor.hasAttribute("download") ||
      anchor.getAttribute("href")?.startsWith("#")
    )
      return;
    if (open(anchor.href)) event.preventDefault();
  }
  return (
    <Navigation.Provider value={{ open, status, data }}>
      <div style={{ display: "contents" }} onClickCapture={intercept}>
        {view ?? children}
      </div>
    </Navigation.Provider>
  );
}
