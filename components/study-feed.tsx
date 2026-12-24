"use client";

import { useContext, useEffect, useMemo, useRef, useState, type TouchEvent, type WheelEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { Navigation } from "./navigation";
import StudyNav from "./study-nav";
import LessonMarkdown from "./lesson-markdown";
import ReelIcon from "./reel-icon";
import { lessonHref } from "@/lib/notebook";
import { reelTarget, reelSectionUrl } from "@/lib/mobile-study";
import { reelsForBook, reelSwipeDirection, findReelIndex, readReelBookmarks, toggleReelBookmark, reelPositionKey, type ReelPosition, type ReelBookmark } from "@/lib/study-reels";

const storageKey = "marcy-reels-v1";
const bookmarksKey = "marcy-reels-bookmarks-v1";
type Panel = "browse" | "saved" | "share";

export default function StudyFeed() {
  const { data, status } = useContext(Navigation);
  const [cursor, setCursor] = useState<ReelPosition>({ book: "python", lesson: "", part: 0 });
  const [bookmarks, setBookmarks] = useState<ReelBookmark[]>([]);
  const [ready, setReady] = useState(false);
  const [direction, setDirection] = useState<"up" | "down" | "none">("none");
  const [panel, setPanel] = useState<Panel>("browse");
  const [notice, setNotice] = useState("");
  const [shareLink, setShareLink] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const shareField = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number; top: boolean; bottom: boolean; outsideContent: boolean } | null>(null);
  const lastWheel = useRef(0);
  const books = useMemo(() => data?.books.filter(book => book.pages.length) ?? [], [data]);
  const book = books.find(b => b.slug === cursor.book) ?? books.find(b => b.pages.some(page => page.slug === cursor.lesson)) ?? books.find(b => b.slug === "python") ?? books[0];
  const reels = useMemo(() => book && data ? reelsForBook(book, data.bodies) : [], [book, data]);
  const lessons = useMemo(() => new Set(Object.keys(data?.bodies ?? {})), [data]);
  const index = findReelIndex(reels, cursor);
  const reel = reels[index];
  const lessonIndex = book?.pages.findIndex(page => page.slug === reel?.lesson.slug) ?? -1;
  const partCount = reels.filter(item => item.lesson.slug === reel?.lesson.slug).length;
  const currentBookmark: ReelBookmark | null = book && reel ? { book: book.slug, lesson: reel.lesson.slug, part: reel.part, title: reel.lesson.title, bookTitle: book.title } : null;
  const saved = currentBookmark !== null && bookmarks.some(item => reelPositionKey(item) === reelPositionKey(currentBookmark));

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = reelTarget(location.search);
      if (target) setCursor(target);
      try {
        if (!target) {
          const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
          if (saved && typeof saved.book === "string" && typeof saved.lesson === "string" && Number.isInteger(saved.part) && saved.part >= 0) setCursor(saved);
        }
      } catch { /* start without a saved reading position */ }
      try { setBookmarks(readReelBookmarks(localStorage.getItem(bookmarksKey))); }
      catch { /* read without local storage */ }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!ready || !book || !reel) return;
    try { localStorage.setItem(storageKey, JSON.stringify({ book: book.slug, lesson: reel.lesson.slug, part: reel.part })); } catch { /* continue without storage */ }
  }, [ready, book, reel]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(bookmarksKey, JSON.stringify(bookmarks)); } catch { /* save for this tab only */ }
  }, [bookmarks, ready]);
  useEffect(() => { if (scroller.current) scroller.current.scrollTop = 0; }, [reel]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function chooseCursor(next: ReelPosition, slide: "up" | "down" | "none" = "none") {
    if (reelTarget(location.search)) history.replaceState(history.state, "", "/reels");
    setDirection(slide);
    setNotice("");
    setCursor(next);
  }
  function go(target: number) {
    const next = reels[target];
    if (!next || !book) return;
    chooseCursor({ book: book.slug, lesson: next.lesson.slug, part: next.part }, target > index ? "up" : "down");
  }
  function edges() {
    const el = scroller.current;
    return { top: !el || el.scrollTop <= 3, bottom: !el || el.scrollHeight - el.clientHeight - el.scrollTop <= 3 };
  }
  function startTouch(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1 || (event.target instanceof Element && event.target.closest("a, button, input, select"))) { touch.current = null; return; }
    const finger = event.touches[0];
    const outsideContent = !(event.target instanceof Node && scroller.current?.contains(event.target));
    touch.current = { x: finger.clientX, y: finger.clientY, outsideContent, ...(outsideContent ? { top: true, bottom: true } : edges()) };
  }
  function endTouch(event: TouchEvent<HTMLDivElement>) {
    const start = touch.current; touch.current = null;
    if (!start || event.touches.length || window.getSelection()?.type === "Range") return;
    const finger = event.changedTouches[0];
    if (!finger) return;
    const dy = finger.clientY - start.y, dx = finger.clientX - start.x;
    const swipe = reelSwipeDirection(dx, dy, start, start.outsideContent ? { top: true, bottom: true } : edges());
    if (swipe) go(index + swipe);
  }
  function onWheel(event: WheelEvent<HTMLDivElement>) {
    if (event.ctrlKey || Math.abs(event.deltaY) < 18 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const outsideContent = !(event.target instanceof Node && scroller.current?.contains(event.target));
    const edge = outsideContent ? { top: true, bottom: true } : edges();
    const now = Date.now();
    const idle = now - lastWheel.current > 350;
    lastWheel.current = now;
    if (!idle) return;
    if (event.deltaY > 0 && edge.bottom) go(index + 1);
    if (event.deltaY < 0 && edge.top) go(index - 1);
  }
  function key(event: KeyboardEvent<HTMLElement>) {
    if (event.repeat || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || (event.target instanceof Element && event.target.closest("button, a, select, input, dialog"))) return;
    const edge = edges();
    if ((event.key === "ArrowDown" || event.key === "PageDown") && edge.bottom) { event.preventDefault(); go(index + 1); }
    if ((event.key === "ArrowUp" || event.key === "PageUp") && edge.top) { event.preventDefault(); go(index - 1); }
    if (event.key === "ArrowRight") { event.preventDefault(); go(index + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); go(index - 1); }
  }
  function openPanel(next: Panel) {
    setPanel(next);
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }
  function closePanel() { dialog.current?.close(); }
  function toggleSave() {
    if (!currentBookmark) return;
    setBookmarks(current => toggleReelBookmark(current, currentBookmark));
    setNotice(saved ? "Removed from saved" : "Section saved");
  }
  async function share() {
    if (!currentBookmark) return;
    const url = reelSectionUrl(location.origin, currentBookmark);
    setShareLink(url);
    if (navigator.share) {
      try { await navigator.share({ title: currentBookmark.title, text: `Study this section in Marcy Notebook`, url }); return; }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); setNotice("Section link copied"); }
    catch { openPanel("share"); }
  }
  async function copyLink() {
    try { await navigator.clipboard.writeText(shareLink); closePanel(); setNotice("Section link copied"); }
    catch { shareField.current?.focus(); shareField.current?.select(); }
  }

  return <main className="study-screen reel-screen">
    <StudyNav mode="reels" />
    <section className="study-shell reel-shell" onKeyDown={key} aria-label="Study reels">
      <header className="reel-topbar">
        <h1>Marcy<span> / Reels</span></h1>
        <div className="reel-top-actions">
          <button className="reel-top-button" onClick={() => openPanel("saved")} aria-label={`Saved sections (${bookmarks.length})`}><ReelIcon name="bookmark"/><span>Saved</span></button>
          <button className="reel-top-button" onClick={() => openPanel("browse")} disabled={!book} aria-label="Browse curriculum"><ReelIcon name="browse"/><span>Browse</span></button>
        </div>
      </header>
      {ready && book && reel ? <>
        <div className="reel-meter">
          <progress value={index + 1} max={reels.length} aria-label="Book progress" />
          <span>{index + 1}/{reels.length}</span>
        </div>
        <div className="reel-stage" onTouchStart={startTouch} onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }} onWheel={onWheel}>
          <div className="reel-content" ref={scroller} tabIndex={0} aria-label="Lesson content; scroll to read, swipe at the edge to change section">
            <article key={`${book.slug}:${reel.lesson.slug}:${reel.part}`} className={`markdown reel-article reel-enter-${direction}`}>
              <LessonMarkdown lesson={reel.lesson} markdown={reel.markdown} lessons={lessons} fragment />
            </article>
          </div>
          <aside className="reel-action-rail" aria-label="Section actions">
            <button className="reel-action" onClick={toggleSave} aria-pressed={saved} aria-label={saved ? "Remove saved section" : "Save section"}><span className="reel-action-icon"><ReelIcon name="bookmark" filled={saved}/></span><span>{saved ? "Saved" : "Save"}</span></button>
            <button className="reel-action" onClick={() => void share()} aria-label="Share section"><span className="reel-action-icon"><ReelIcon name="share"/></span><span>Share</span></button>
            <div className="reel-action-divider" />
            <button className="reel-action reel-turn" disabled={index === 0} onClick={() => go(index - 1)} aria-label="Previous section"><span className="reel-action-icon"><ReelIcon name="up"/></span><span>Prev</span></button>
            <button className="reel-action reel-turn" disabled={index === reels.length - 1} onClick={() => go(index + 1)} aria-label="Next section"><span className="reel-action-icon"><ReelIcon name="down"/></span><span>Next</span></button>
          </aside>
        </div>
        <footer className="reel-caption" onTouchStart={startTouch} onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }} onWheel={onWheel}>
          <div className="reel-caption-top"><span className="reel-book-name">{book.title}</span><span className="reel-part">{reel.part + 1}/{partCount} · Lesson {lessonIndex + 1}/{book.pages.length}</span></div>
          <h2>{reel.lesson.title}</h2>
          <div className="reel-caption-bottom"><span>{index === reels.length - 1 ? "Book complete" : "↑ Swipe for the next section"}</span><Link href={lessonHref(reel.lesson.slug)} prefetch={false} className="desktop-study-link">Full lesson ↗</Link></div>
        </footer>
        {notice && <div className="reel-notice" role="status">{notice}</div>}
      </> : <div className="study-empty" role="status"><p>{status.some(line => line.includes("unavailable")) && !data ? "Curriculum couldn’t be loaded." : "Loading the curriculum…"}</p>{status.some(line => line.includes("unavailable")) && !data && <button className="study-primary" onClick={() => location.reload()}>Retry</button>}</div>}
      <dialog ref={dialog} className="reel-panel" aria-label={panel === "browse" ? "Browse curriculum" : panel === "saved" ? "Saved sections" : "Share section"} onClick={event => { if (event.target === event.currentTarget) closePanel(); }}>
        <div className="reel-panel-body">
          <header><h2>{panel === "browse" ? "Browse curriculum" : panel === "saved" ? "Saved sections" : "Share this section"}</h2><button className="reel-panel-close" onClick={closePanel} aria-label="Close panel"><ReelIcon name="close"/></button></header>
          {panel === "browse" && book && reel && <div className="reel-panel-selectors">
            <label>Book<select value={book.slug} onChange={event => chooseCursor({ book: event.target.value, lesson: "", part: 0 })}>{books.map(b => <option value={b.slug} key={b.slug}>{b.title}</option>)}</select></label>
            <label>Lesson<select value={reel.lesson.slug} onChange={event => chooseCursor({ book: book.slug, lesson: event.target.value, part: 0 })}>{book.pages.map(page => <option key={page.slug} value={page.slug}>{page.title}</option>)}</select></label>
            <button className="reel-panel-primary" onClick={closePanel}>Read lesson</button>
          </div>}
          {panel === "saved" && <div className="reel-saved-list">{bookmarks.length ? bookmarks.map(item => <div className="reel-saved-row" key={reelPositionKey(item)}><button className="reel-saved-open" onClick={() => { chooseCursor(item); closePanel(); }}><strong>{item.title}</strong><span>{item.bookTitle} · Part {item.part + 1}</span></button><button className="reel-saved-remove" onClick={() => setBookmarks(current => toggleReelBookmark(current, item))} aria-label={`Remove ${item.title}, part ${item.part + 1}`}><ReelIcon name="close"/></button></div>) : <p className="reel-panel-empty">Save a section to revisit it here later.</p>}</div>}
          {panel === "share" && <div className="reel-panel-selectors"><label>Section link<input ref={shareField} readOnly value={shareLink} onFocus={event => event.currentTarget.select()} /></label><button className="reel-panel-primary" onClick={() => void copyLink()}><ReelIcon name="copy"/> Copy link</button></div>}
        </div>
      </dialog>
    </section>
  </main>;
}
