"use client";

import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import { loadNotebook } from "@/lib/local-cache";
import { shelfRows, type Bundle } from "@/lib/notebook";
import { Navigation } from "./navigation";
import Home from "./home";
import Terminal from "./terminal";
import BookContents from "./book-contents";
import BookLesson from "./book-lesson";
import PythonGame from "./python-game";
import StudyFeed from "./study-feed";
import { mobileStudyUrl } from "@/lib/mobile-study";
import { useMobileStudy } from "./use-mobile-study";

function screen(data: Bundle | undefined, url: URL, navigationId: number) {
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (path === "/") return <Home />;
  if (path === "/game") return <PythonGame />;
  if (path === "/reels") return <StudyFeed key={`${url.search}:${navigationId}`} />;
  if (!data) return null;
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
  const mobile = useMobileStudy();
  const navigationId = useRef(0);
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
    function currentUrl() {
      const current = new URL(location.href);
      return mobile ? mobileStudyUrl(current) : current;
    }
    function redirectMobile() {
      const target = currentUrl();
      if (target.href !== location.href) {
        history.replaceState(history.state, "", target);
        setView(screen(data, target, ++navigationId.current));
        window.scrollTo(0, 0);
      }
    }
    function back() {
      const target = currentUrl();
      if (target.href !== location.href) history.replaceState(history.state, "", target);
      setView(screen(data, target, ++navigationId.current));
    }
    // Also handle a direct link or a viewport changing from desktop to mobile.
    const frame = requestAnimationFrame(redirectMobile);
    window.addEventListener("popstate", back);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", back);
    };
  }, [data, mobile]);

  function open(href: string) {
    const current = new URL(href, location.href);
    if (current.origin !== location.origin) return false;
    const url = mobile ? mobileStudyUrl(current) : current;
    const next = screen(data, url, ++navigationId.current);
    if (!next) return false;
    if (
      url.pathname === location.pathname &&
      url.search === location.search
    ) {
      if (url.hash !== location.hash) location.hash = url.hash;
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
    <Navigation.Provider value={{ open, status, data, mobile }}>
      <div style={{ display: "contents" }} onClickCapture={intercept}>
        {view ?? children}
      </div>
    </Navigation.Provider>
  );
}
