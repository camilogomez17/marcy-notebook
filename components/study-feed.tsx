"use client";

import { useContext, useEffect, useMemo, useRef, useState, type TouchEvent, type WheelEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { Navigation } from "./navigation";
import StudyNav from "./study-nav";
import LessonMarkdown from "./lesson-markdown";
import { lessonHref } from "@/lib/notebook";
import { reelTarget } from "@/lib/mobile-study";
import { reelsForBook, reelSwipeDirection } from "@/lib/study-reels";

const storageKey = "marcy-reels-v1";
type Cursor = { book: string; lesson: string; part: number };

export default function StudyFeed() {
  const { data, status } = useContext(Navigation);
  const [cursor, setCursor] = useState<Cursor>({ book: "python", lesson: "", part: 0 });
  const [ready, setReady] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number; top: boolean; bottom: boolean } | null>(null);
  const lastWheel = useRef(0);
  const books = useMemo(() => data?.books.filter(book => book.pages.length) ?? [], [data]);
  const book = books.find(b => b.slug === cursor.book) ?? books.find(b => b.pages.some(page => page.slug === cursor.lesson)) ?? books.find(b => b.slug === "python") ?? books[0];
  const reels = useMemo(() => book && data ? reelsForBook(book, data.bodies) : [], [book, data]);
  const lessons = useMemo(() => new Set(Object.keys(data?.bodies ?? {})), [data]);
  const matched = reels.findIndex(reel => reel.lesson.slug === cursor.lesson && reel.part === cursor.part);
  const index = Math.max(0, matched);
  const reel = reels[index];
  const lessonIndex = book?.pages.findIndex(page => page.slug === reel?.lesson.slug) ?? -1;
  const partCount = reels.filter(item => item.lesson.slug === reel?.lesson.slug).length;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = reelTarget(location.search);
      if (target) setCursor(target);
      else {
        try {
          const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
          if (saved && typeof saved.book === "string" && typeof saved.lesson === "string" && Number.isInteger(saved.part) && saved.part >= 0) setCursor(saved);
        } catch { /* no saved progress */ }
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!ready || !book || !reel) return;
    try { localStorage.setItem(storageKey, JSON.stringify({ book: book.slug, lesson: reel.lesson.slug, part: reel.part })); } catch { /* continue without storage */ }
  }, [ready, book, reel]);
  useEffect(() => { if (scroller.current) scroller.current.scrollTop = 0; }, [reel]);

  function chooseCursor(next: Cursor) {
    // A direct lesson link is an entry point; after moving, reload resumes the new position.
    if (reelTarget(location.search)) history.replaceState(history.state, "", "/reels");
    setCursor(next);
  }
  function go(target: number) {
    const next = reels[target];
    if (!next || !book) return;
    chooseCursor({ book: book.slug, lesson: next.lesson.slug, part: next.part });
  }
  function edges() {
    const el = scroller.current;
    return { top: !el || el.scrollTop <= 3, bottom: !el || el.scrollHeight - el.clientHeight - el.scrollTop <= 3 };
  }
  function startTouch(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1) { touch.current = null; return; }
    const finger = event.touches[0];
    touch.current = { x: finger.clientX, y: finger.clientY, ...edges() };
  }
  function endTouch(event: TouchEvent<HTMLDivElement>) {
    const start = touch.current; touch.current = null;
    if (!start || event.touches.length || window.getSelection()?.type === "Range") return;
    const finger = event.changedTouches[0];
    if (!finger) return;
    const dy = finger.clientY - start.y, dx = finger.clientX - start.x;
    const direction = reelSwipeDirection(dx, dy, start, edges());
    if (direction) go(index + direction);
  }
  function onWheel(event: WheelEvent<HTMLDivElement>) {
    if (event.ctrlKey || Math.abs(event.deltaY) < 18 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const edge = edges();
    const now = Date.now();
    const idle = now - lastWheel.current > 350;
    lastWheel.current = now;
    if (!idle) return;
    if (event.deltaY > 0 && edge.bottom) go(index + 1);
    if (event.deltaY < 0 && edge.top) go(index - 1);
  }
  function key(event: KeyboardEvent<HTMLElement>) {
    if (event.repeat || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || (event.target instanceof Element && event.target.closest("button, a, select, input"))) return;
    const edge = edges();
    if ((event.key === "ArrowDown" || event.key === "PageDown") && edge.bottom) { event.preventDefault(); go(index + 1); }
    if ((event.key === "ArrowUp" || event.key === "PageUp") && edge.top) { event.preventDefault(); go(index - 1); }
    if (event.key === "ArrowRight") { event.preventDefault(); go(index + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); go(index - 1); }
  }

  return <main className="study-screen reel-screen">
    <StudyNav mode="reels" />
    <section className="study-shell reel-shell" onKeyDown={key} aria-label="Study reels">
      <header className="study-heading"><div><p className="study-kicker">Marcy curriculum</p><h1>Study Reels</h1></div><Link href="/game" className="study-secondary" prefetch={false}>Practice →</Link></header>
      {ready && book && reel ? <>
        <div className="reel-selectors">
          <label><span>Book</span><select value={book.slug} onChange={event => chooseCursor({ book: event.target.value, lesson: "", part: 0 })}>{books.map(b => <option value={b.slug} key={b.slug}>{b.title}</option>)}</select></label>
          <label><span>Lesson</span><select value={reel.lesson.slug} onChange={event => chooseCursor({ book: book.slug, lesson: event.target.value, part: 0 })}>{book.pages.map(page => <option key={page.slug} value={page.slug}>{page.title}</option>)}</select></label>
        </div>
        <div className="study-progress"><span>Section</span><progress value={index + 1} max={reels.length} /><span>{index + 1}/{reels.length}</span></div>
        <div className="reel-card" onTouchStart={startTouch} onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }} onWheel={onWheel}>
          <div className="reel-card-header"><span>Lesson {lessonIndex + 1} / {book.pages.length}</span><span>Part {reel.part + 1} / {partCount}</span></div>
          <div className="reel-content" ref={scroller} tabIndex={0} aria-label="Lesson content; scroll to read, swipe at the edge to change section">
            <article key={`${book.slug}:${reel.lesson.slug}:${reel.part}`} className="markdown reel-article">
              <h2 className="reel-title">{reel.lesson.title}</h2>
              <LessonMarkdown lesson={reel.lesson} markdown={reel.markdown} lessons={lessons} fragment />
            </article>
          </div>
          <div className="reel-card-footer"><Link href={lessonHref(reel.lesson.slug)} prefetch={false} className="desktop-study-link">Full lesson ↗</Link><span className="mobile-study-label">{book.title}</span><span aria-hidden="true">↑ Swipe up</span></div>
        </div>
        <div className="reel-controls"><button disabled={index === 0} onClick={() => go(index - 1)} aria-label="Previous section">↑ Previous</button><button disabled={index === reels.length - 1} onClick={() => go(index + 1)} aria-label="Next section">Next ↓</button></div>
        <p className="study-hint">{index === reels.length - 1 ? "Book complete. Choose a different book to continue." : "Swipe up at the bottom for the next section; swipe down at the top to go back."}</p>
      </> : <div className="study-empty" role="status"><p>{status.some(line => line.includes("unavailable")) && !data ? "Curriculum couldn’t be loaded." : "Loading the curriculum…"}</p>{status.some(line => line.includes("unavailable")) && !data && <button className="study-primary" onClick={() => location.reload()}>Retry</button>}</div>}
    </section>
  </main>;
}
