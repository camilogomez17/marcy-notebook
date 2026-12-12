"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

function spreadGeometry(pane: HTMLDivElement, columns: HTMLDivElement, end: HTMLSpanElement) {
  const style = getComputedStyle(columns);
  const gap = parseFloat(style.columnGap) || 0;
  const pagesPerTurn = Number(style.columnCount) || 1;
  const stride = pane.clientWidth + gap;
  const offset = end.getBoundingClientRect().left - columns.getBoundingClientRect().left;
  const leaves = Math.max(1, 1 + Math.floor((offset + 1) / (stride / pagesPerTurn)));
  return { stride, leaves, count: Math.ceil(leaves / pagesPerTurn), gap, pagesPerTurn };
}

export default function PagedLesson({
  book,
  page,
  totalPages,
  previous,
  next,
  children,
}: {
  book: string;
  page?: number;
  totalPages: number;
  previous?: string;
  next?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const viewport = useRef<HTMLDivElement>(null);
  const columnsRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLSpanElement>(null);
  const spacerRef = useRef<HTMLSpanElement>(null);
  const blank = page === undefined || page === 1 ? 1 : 0;
  const [position, setPosition] = useState({ index: 0, count: 1, leaves: 1 + blank, pagesPerTurn: 2 });

  const geometry = useCallback(() => {
    const pane = viewport.current;
    const columns = columnsRef.current;
    const end = endRef.current;
    if (!pane?.clientWidth || !columns || !end) return;
    const result = spreadGeometry(pane, columns, end);
    if (spacerRef.current) {
      spacerRef.current.style.width = (result.count * result.stride - result.gap) + "px";
    }
    return result;
  }, []);

  const measure = useCallback(() => {
    const pane = viewport.current;
    const layout = geometry();
    if (!pane || !layout) return;
    const { count, leaves, stride, pagesPerTurn } = layout;
    const index = Math.min(count - 1, Math.round(pane.scrollLeft / stride));
    setPosition((current) =>
      current.index === index && current.count === count && current.leaves === leaves && current.pagesPerTurn === pagesPerTurn
        ? current : { index, count, leaves, pagesPerTurn },
    );
  }, [geometry]);

  useEffect(() => {
    const pane = viewport.current;
    if (!pane) return;

    function goToHash() {
      const layout = geometry();
      if (!pane || !layout) return;
      const hash = window.location.hash.slice(1);
      if (hash === "last-screen") {
        pane.scrollLeft = (layout.count - 1) * layout.stride;
      } else if (hash) {
        let id = hash;
        try {
          id = decodeURIComponent(hash);
        } catch {
          // Keep the literal hash when it contains an invalid escape.
        }
        const target = pane.querySelector("#" + CSS.escape(id));
        if (target) {
          const offset = target.getBoundingClientRect().left - pane.getBoundingClientRect().left + pane.scrollLeft;
          pane.scrollLeft = Math.floor((offset + 1) / layout.stride) * layout.stride;
        }
      }
      measure();
    }

    let previousStride = geometry()?.stride;
    const observer = new ResizeObserver(() => {
      const layout = geometry();
      if (previousStride && layout && previousStride !== layout.stride) {
        const index = Math.min(layout.count - 1, Math.round(pane.scrollLeft / previousStride));
        pane.scrollLeft = index * layout.stride;
      }
      previousStride = layout?.stride;
      goToHash();
    });
    observer.observe(pane);
    const onToggle = () => requestAnimationFrame(goToHash);
    pane.addEventListener("toggle", onToggle, true);
    const frame = requestAnimationFrame(goToHash);
    pane.addEventListener("load", goToHash, true);
    pane.addEventListener("scroll", measure);
    window.addEventListener("hashchange", goToHash);

    return () => {
      observer.disconnect();
      pane.removeEventListener("toggle", onToggle, true);
      cancelAnimationFrame(frame);
      pane.removeEventListener("load", goToHash, true);
      pane.removeEventListener("scroll", measure);
      window.removeEventListener("hashchange", goToHash);
    };
  }, [geometry, measure]);

  const turn = useCallback((direction: -1 | 1) => {
    const pane = viewport.current;
    const layout = geometry();
    if (!pane || !layout) return;
    const { stride, count } = layout;
    const index = Math.round(pane.scrollLeft / stride);
    const target = index + direction;
    if (target >= 0 && target < count) {
      // Clear a lesson anchor once the reader chooses another screen.
      if (window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      pane.scrollLeft = target * stride;
      measure();
      return;
    }

    const href = direction === -1 ? previous : next;
    if (href) {
      const target = direction === -1 ? href + "#last-screen" : href;
      if (!navigator.onLine) window.location.assign(target);
      else router.push(target);
    }
  }, [geometry, measure, next, previous, router]);

  useEffect(() => {
    function turnWithKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (window.getSelection()?.type === "Range") return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      turn(event.key === "ArrowLeft" ? -1 : 1);
    }

    window.addEventListener("keydown", turnWithKey);
    return () => window.removeEventListener("keydown", turnWithKey);
  }, [turn]);

  const [speaking, setSpeaking] = useState(false);
  const speechRun = useRef(0);
  const lastSpread = useRef("");
  const speechKey = "marcy-reader-enabled:" + book;
  const stopSpeech = useCallback(() => {
    speechRun.current++;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    try { sessionStorage.removeItem(speechKey); } catch {}
    lastSpread.current = "";
    setSpeaking(false);
  }, [speechKey]);
  useEffect(() => {
    try { setSpeaking(sessionStorage.getItem(speechKey) === "1"); } catch {}
    return () => {
      speechRun.current++;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      lastSpread.current = "";
    };
  }, [speechKey]);
  const readSpread = useCallback(() => {
    const pane = viewport.current;
    const columns = columnsRef.current;
    const layout = geometry();
    if (!pane || !columns || !layout || !("speechSynthesis" in window)) return;
    const index = Math.round(pane.scrollLeft / layout.stride);
    const key = [page, index, layout.pagesPerTurn, pane.clientWidth].join(":");
    if (lastSpread.current === key) return;
    lastSpread.current = key;
    const run = ++speechRun.current;
    window.speechSynthesis.cancel();
    const bounds = pane.getBoundingClientRect();
    const walker = document.createTreeWalker(columns, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const parts: string[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const value = node.textContent || "";
      if (!value.trim() || node.parentElement?.closest("[aria-hidden=true], script, style")) continue;
      const words = /\S+\s*/g;
      for (const match of value.matchAll(words)) {
        const start = match.index ?? 0;
        range.setStart(node, start);
        range.setEnd(node, start + match[0].trimEnd().length);
        if (Array.from(range.getClientRects()).some(rect =>
          rect.width > 0 && rect.height > 0 &&
          rect.left + rect.width / 2 >= bounds.left &&
          rect.left + rect.width / 2 < bounds.right &&
          rect.bottom > bounds.top && rect.top < bounds.bottom
        )) parts.push(match[0].trim());
      }
    }
    const chunks = parts.join(" ").match(/.{1,180}(?:\s|$)|.{1,180}/g) || [];
    const speak = (i: number) => {
      if (run !== speechRun.current || i >= chunks.length) return;
      const utterance = new SpeechSynthesisUtterance(chunks[i].trim());
      utterance.volume = 0.8;
      utterance.onend = () => speak(i + 1);
      utterance.onerror = () => { if (run === speechRun.current) lastSpread.current = ""; };
      window.speechSynthesis.speak(utterance);
    };
    speak(0);
  }, [geometry, page]);
  useEffect(() => {
    if (!speaking) return;
    const frame = requestAnimationFrame(readSpread);
    return () => cancelAnimationFrame(frame);
  }, [speaking, position.index, position.pagesPerTurn, position.count, readSpread]);
  const toggleSpeech = () => {
    if (speaking) { stopSpeech(); return; }
    if (!("speechSynthesis" in window)) return;
    try { sessionStorage.setItem(speechKey, "1"); } catch {}
    setSpeaking(true);
    readSpread();
  };

  const visibleBlank = position.pagesPerTurn === 2 ? blank : 0;
  const start = position.index * position.pagesPerTurn - visibleBlank;
  const first = Math.max(0, start);
  const last = Math.max(first, Math.min(position.leaves - visibleBlank - 1, start + position.pagesPerTurn - 1));
  const label = (leaf: number) => {
    if (page === undefined) return String(leaf + 1);
    return leaf === 0 ? String(page) : page + "." + (leaf + 1);
  };
  const numbers = first === last ? label(first) : label(first) + "–" + label(last);

  // Store normalized reading intervals per lesson so revisiting or resizing
  // does not count the same material twice.
  type Coverage = Record<string, [number, number][]>;
  const storageKey = "marcy-reading-coverage-v1:" + book;
  const [coverage, setCoverage] = useState<Coverage>({});
  const [loadedKey, setLoadedKey] = useState("");
  useEffect(() => {
    try { setCoverage(JSON.parse(localStorage.getItem(storageKey) || "{}")); }
    catch { setCoverage({}); }
    setLoadedKey(storageKey);
  }, [storageKey]);

  useEffect(() => {
    if (page === undefined || loadedKey !== storageKey) return;
    const timer = window.setTimeout(() => {
      const pane = viewport.current;
      const layout = geometry();
      if (!pane || !layout || document.visibilityState !== "visible") return;
      const opening = layout.pagesPerTurn === 2 ? blank : 0;
      const total = Math.max(1, layout.leaves - opening);
      const start = Math.round(pane.scrollLeft / layout.stride) * layout.pagesPerTurn - opening;
      const a = Math.max(0, start) / total;
      const b = Math.min(total, start + layout.pagesPerTurn) / total;
      if (b <= a) return;
      setCoverage(current => {
        let latest = current;
        try { latest = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify(current)); } catch {}
        const intervals: [number, number][] = [...(latest[String(page)] || []), [a, b]];
        intervals.sort((x, y) => x[0] - y[0]);
        const merged: [number, number][] = [];
        for (const interval of intervals) {
          const tail = merged.at(-1);
          if (tail && interval[0] <= tail[1] + 1e-9) tail[1] = Math.max(tail[1], interval[1]);
          else merged.push([...interval]);
        }
        const updated = { ...latest, [String(page)]: merged };
        try { localStorage.setItem(storageKey, JSON.stringify(updated)); } catch {}
        return updated;
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [page, loadedKey, storageKey, position, geometry, blank]);

  const read = Object.entries(coverage).reduce((sum, [key, intervals]) =>
    Number(key) >= 1 && Number(key) <= totalPages
      ? sum + intervals.reduce((n, [a, b]) => n + b - a, 0) : sum, 0);
  const progress = Math.min(100, Math.floor((read / Math.max(1, totalPages)) * 100 + 1e-8));

  return (
    <>
      <div className="flex shrink-0 justify-end pb-1">
        <button type="button" onClick={toggleSpeech} aria-pressed={speaking} aria-label={speaking ? "Stop reading aloud" : "Read aloud"} title={speaking ? "Stop reading aloud" : "Read aloud"} className="grid h-9 w-9 place-items-center rounded-lg border border-current/20 hover:bg-neutral-500/15 focus-visible:outline focus-visible:outline-2">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4z"/>
            {speaking ? <path d="m16 9 6 6m0-6-6 6"/> : <><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/></>}
          </svg>
        </button>
      </div>
      <div ref={viewport} className="page-viewport">
        <div ref={columnsRef} className="page-columns">
          {blank > 0 && <div className="opening-blank" aria-hidden="true" />}
          {children}
          <span ref={endRef} className="spread-end" aria-hidden="true" />
        </div>
        <span ref={spacerRef} className="spread-spacer" aria-hidden="true" />
      </div>
      <div className="flex shrink-0 items-center gap-3 py-2 text-xs tabular-nums">
        <div role="progressbar" aria-label={book + " cumulative reading progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-800">
          <div className="h-full rounded-full bg-white transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${progress}%` }} />
        </div>
        <span aria-hidden="true" className="min-w-[4ch] text-right">{progress}%</span>
      </div>
      <nav className="page-controls" aria-label="Page turns">
        <button type="button" onClick={() => turn(-1)} aria-label="Previous page" aria-keyshortcuts="ArrowLeft" disabled={position.index === 0 && !previous}>
          ← <span>Previous</span>
        </button>
        <span className="book-folio" role="status">{book} · {page === undefined ? "Contents " : ""}{numbers}</span>
        <button type="button" onClick={() => turn(1)} aria-label="Next page" aria-keyshortcuts="ArrowRight" disabled={position.index === position.count - 1 && !next}>
          <span>Next</span> →
        </button>
      </nav>
    </>
  );
}
