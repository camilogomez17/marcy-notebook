"use client";

import { useCallback, useContext, useEffect, useMemo, useRef, useState, type TouchEvent, type WheelEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { Navigation } from "./navigation";
import StudyNav from "./study-nav";
import ReelPages from "./reel-pages";
import ReelIcon from "./reel-icon";
import { lessonHref } from "@/lib/notebook";
import { reelTarget, reelSectionUrl } from "@/lib/mobile-study";
import { reelsForBook, reelSwipeDirection, findReelIndex, readReelBookmarks, toggleReelBookmark, reelPositionKey, clampReelScreen, nextReelScreen, type ReelPosition, type ReelBookmark } from "@/lib/study-reels";

const storageKey = "marcy-reels-v1";
const bookmarksKey = "marcy-reels-bookmarks-v1";
type Panel = "browse" | "saved" | "share";
type ReadingCursor = ReelPosition & { screen?: number };
const bothEdges = { top: true, bottom: true };

export default function StudyFeed() {
  const { data, status } = useContext(Navigation);
  const [cursor, setCursor] = useState<ReadingCursor>({ book: "python", lesson: "", part: 0, screen: 0 });
  const [bookmarks, setBookmarks] = useState<ReelBookmark[]>([]);
  const [ready, setReady] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [panel, setPanel] = useState<Panel>("browse");
  const [notice, setNotice] = useState("");
  const [shareLink, setShareLink] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const shareField = useRef<HTMLInputElement>(null);
  const main = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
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
  const currentId = currentBookmark ? reelPositionKey(currentBookmark) : "";
  const count = counts[currentId] ?? 1;
  const screen = clampReelScreen(cursor.screen ?? 0, count);
  const activeSectionCount = counts[currentId];
  const canPrevious = index > 0 || screen > 0;
  const canNext = index < reels.length - 1 || screen < count - 1;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = reelTarget(location.search);
      if (target) setCursor(target);
      try {
        if (!target) {
          const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
          if (saved && typeof saved.book === "string" && typeof saved.lesson === "string" && Number.isInteger(saved.part) && saved.part >= 0) setCursor({ ...saved, screen: Number.isSafeInteger(saved.screen) && saved.screen >= 0 ? saved.screen : 0 });
        }
      } catch { /* start without a saved reading position */ }
      try { setBookmarks(readReelBookmarks(localStorage.getItem(bookmarksKey))); }
      catch { /* read without local storage */ }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!ready || !book || !reel || activeSectionCount === undefined) return;
    try { localStorage.setItem(storageKey, JSON.stringify({ book: book.slug, lesson: reel.lesson.slug, part: reel.part, screen })); } catch { /* continue without storage */ }
  }, [ready, book, reel, screen, activeSectionCount]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(bookmarksKey, JSON.stringify(bookmarks)); } catch { /* save for this tab only */ }
  }, [bookmarks, ready]);
  useEffect(() => {
    function update() {
      setCanFullscreen(Boolean(document.fullscreenEnabled && main.current?.requestFullscreen));
      setFullscreen(document.fullscreenElement === main.current);
    }
    const frame = requestAnimationFrame(update);
    document.addEventListener("fullscreenchange", update);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("fullscreenchange", update); };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function chooseCursor(next: ReadingCursor) {
    if (reelTarget(location.search)) history.replaceState(history.state, "", "/reels");
    setNotice("");
    setCursor(next);
  }
  const onMeasure = useCallback((id: string, pages: number) => {
    setCounts(current => current[id] === pages ? current : { ...current, [id]: pages });
  }, []);
  const onScreen = useCallback((page: number) => {
    setCursor(current => current.screen === page ? current : { ...current, screen: page });
  }, []);
  function turn(direction: -1 | 1) {
    if (!book || activeSectionCount === undefined) return;
    const target = nextReelScreen(index, screen, count, reels.length, direction);
    if (!target) return;
    const next = reels[target.section];
    if (next) chooseCursor({ book: book.slug, lesson: next.lesson.slug, part: next.part, screen: target.screen });
  }
  function startTouch(event: TouchEvent<HTMLElement>) {
    if (event.touches.length !== 1 || (event.target instanceof Element && event.target.closest("a, button, input, select"))) { touch.current = null; return; }
    const finger = event.touches[0];
    touch.current = { x: finger.clientX, y: finger.clientY };
  }
  function endTouch(event: TouchEvent<HTMLElement>) {
    const start = touch.current; touch.current = null;
    if (!start || event.touches.length || window.getSelection()?.type === "Range") return;
    const finger = event.changedTouches[0];
    if (!finger) return;
    const swipe = reelSwipeDirection(finger.clientX - start.x, finger.clientY - start.y, bothEdges, bothEdges);
    if (swipe) turn(swipe);
  }
  function onWheel(event: WheelEvent<HTMLElement>) {
    if (event.ctrlKey || Math.abs(event.deltaY) < 18 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const now = Date.now();
    const idle = now - lastWheel.current > 220;
    lastWheel.current = now;
    if (idle) turn(event.deltaY > 0 ? 1 : -1);
  }
  function key(event: KeyboardEvent<HTMLElement>) {
    if (event.repeat || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || (event.target instanceof Element && event.target.closest("button, a, select, input, dialog"))) return;
    if (["ArrowDown", "PageDown", "ArrowRight"].includes(event.key)) { event.preventDefault(); turn(1); }
    if (["ArrowUp", "PageUp", "ArrowLeft"].includes(event.key)) { event.preventDefault(); turn(-1); }
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === main.current) await document.exitFullscreen();
      else await main.current?.requestFullscreen();
    } catch { setNotice("Fullscreen not available in this browser"); }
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

  return <main ref={main} className="study-screen reel-screen reel-paginated-screen">
    <StudyNav mode="reels" />
    <section className="study-shell reel-shell" onKeyDown={key} aria-label="Study reels">
      <header className="reel-topbar">
        <h1>Reels</h1>
        <div className="reel-top-actions">
          <button className="reel-top-button reel-mobile-action" onClick={toggleSave} disabled={!currentBookmark} aria-pressed={saved} aria-label={saved ? "Remove saved section" : "Save section"}><ReelIcon name="bookmark" filled={saved}/><span>{saved ? "Saved" : "Save"}</span></button>
          <button className="reel-top-button reel-mobile-action" onClick={() => void share()} disabled={!currentBookmark} aria-label="Share section"><ReelIcon name="share"/><span>Share</span></button>
          <button className="reel-top-button" onClick={() => openPanel("saved")} aria-label={`Saved sections (${bookmarks.length})`}><ReelIcon name="collection"/><span>Saved</span></button>
          <button className="reel-top-button" onClick={() => openPanel("browse")} disabled={!book} aria-label="Browse curriculum"><ReelIcon name="browse"/><span>Browse</span></button>
          {canFullscreen && <button className="reel-top-button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}><ReelIcon name={fullscreen ? "collapse" : "expand"}/><span>{fullscreen ? "Exit" : "Expand"}</span></button>}
        </div>
      </header>
      {ready && book && reel ? <>
        <div className="reel-meter">
          <progress value={index + 1} max={reels.length} aria-label="Book progress" />
          <span className="reel-meter-label">{index + 1}/{reels.length}</span>
        </div>
        <div className="reel-stage" onTouchStart={startTouch} onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }} onWheel={onWheel}>
          <div className="reel-pager-stack">
            {reels.slice(Math.max(0, index - 1), index + 2).map(item => {
              const id = reelPositionKey({ book: book.slug, lesson: item.lesson.slug, part: item.part });
              const active = item === reel;
              return <ReelPages key={id} id={id} reel={item} lessons={lessons} active={active} requested={active ? cursor.screen ?? 0 : 0} onMeasure={onMeasure} onScreen={onScreen} />;
            })}
          </div>
          <aside className="reel-action-rail" aria-label="Section actions">
            <button className="reel-action" onClick={toggleSave} aria-pressed={saved} aria-label={saved ? "Remove saved section" : "Save section"}><span className="reel-action-icon"><ReelIcon name="bookmark" filled={saved}/></span><span>{saved ? "Saved" : "Save"}</span></button>
            <button className="reel-action" onClick={() => void share()} aria-label="Share section"><span className="reel-action-icon"><ReelIcon name="share"/></span><span>Share</span></button>
            <div className="reel-action-divider" />
            <button className="reel-action reel-turn" disabled={!canPrevious} onClick={() => turn(-1)} aria-label="Previous page"><span className="reel-action-icon"><ReelIcon name="up"/></span><span>Prev</span></button>
            <button className="reel-action reel-turn" disabled={!canNext} onClick={() => turn(1)} aria-label="Next page"><span className="reel-action-icon"><ReelIcon name="down"/></span><span>Next</span></button>
          </aside>
        </div>
        <footer className="reel-caption" onTouchStart={startTouch} onTouchEnd={endTouch} onTouchCancel={() => { touch.current = null; }} onWheel={onWheel}>
          <div className="reel-caption-info"><h2>{reel.lesson.title}</h2><div className="reel-caption-top"><span>Page {screen + 1}/{count} · Section {reel.part + 1}/{partCount}</span><span className="reel-book-name">{book.title} · Lesson {lessonIndex + 1}/{book.pages.length}</span></div></div>
          <div className="reel-caption-turns"><button disabled={!canPrevious} aria-label="Previous page" onClick={() => turn(-1)}><ReelIcon name="up"/></button><button disabled={!canNext} aria-label="Next page" onClick={() => turn(1)}><ReelIcon name="down"/></button></div>
          <Link href={lessonHref(reel.lesson.slug)} prefetch={false} className="desktop-study-link reel-full-lesson">Full lesson ↗</Link>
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
