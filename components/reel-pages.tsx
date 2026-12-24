"use client";

import { memo, useCallback, useLayoutEffect, useMemo, useRef, type FocusEvent } from "react";
import LessonMarkdown from "./lesson-markdown";
import { clampReelScreen, reelPageCount, type Reel } from "@/lib/study-reels";

/** A single section flows into as many viewport-sized columns as needed. Nearby sections stay mounted. */
export default memo(function ReelPages({ id, reel, lessons, active, requested, onMeasure, onScreen }: {
  id: string;
  reel: Reel;
  lessons: Set<string>;
  active: boolean;
  requested: number;
  onMeasure: (id: string, count: number) => void;
  onScreen: (screen: number) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const columns = useRef<HTMLElement>(null);
  const end = useRef<HTMLSpanElement>(null);
  const spacer = useRef<HTMLSpanElement>(null);
  const desired = useRef(requested);
  const geometry = useRef({ count: 1, stride: 0 });
  const content = useMemo(() => <LessonMarkdown lesson={reel.lesson} markdown={reel.markdown} lessons={lessons} fragment />, [reel, lessons]);

  const scrollToRequested = useCallback(() => {
    const pane = viewport.current;
    const { count, stride } = geometry.current;
    if (pane && stride) pane.scrollLeft = clampReelScreen(desired.current, count) * stride;
  }, []);

  useLayoutEffect(() => {
    desired.current = requested;
    scrollToRequested();
  }, [requested, active, scrollToRequested]);

  useLayoutEffect(() => {
    const pane = viewport.current;
    const article = columns.current;
    const marker = end.current;
    const pad = spacer.current;
    if (!pane || !article || !marker || !pad) return;
    let frame = 0;
    let alive = true;
    function measure() {
      if (!alive || !pane || !article || !marker || !pad || !pane.clientWidth || !pane.clientHeight) return;
      const gap = parseFloat(getComputedStyle(article).columnGap) || 0;
      const stride = pane.clientWidth + gap;
      const offset = marker.getBoundingClientRect().left - article.getBoundingClientRect().left;
      const count = reelPageCount(offset, stride);
      geometry.current = { count, stride };
      pad.style.width = `${count * stride - gap}px`;
      scrollToRequested();
      onMeasure(id, count);
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    // Measure before paint so the first swipe is already available.
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(pane);
    pane.addEventListener("load", schedule, true);
    pane.addEventListener("error", schedule, true);
    document.fonts?.ready.then(() => { if (alive) schedule(); });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      pane.removeEventListener("load", schedule, true);
      pane.removeEventListener("error", schedule, true);
    };
  }, [id, onMeasure, scrollToRequested]);

  function focus(event: FocusEvent<HTMLDivElement>) {
    // Keyboard users can tab into links/code controls on later pages.
    if (!active || event.target === viewport.current || !columns.current || !geometry.current.stride) return;
    const left = event.target.getBoundingClientRect().left - columns.current.getBoundingClientRect().left;
    const page = clampReelScreen(Math.floor((left + 1) / geometry.current.stride), geometry.current.count);
    onScreen(page);
  }

  return <div className="reel-pages" data-active={active ? "true" : "false"} aria-hidden={!active} inert={!active}>
    <div ref={viewport} className="reel-page-viewport" tabIndex={active ? 0 : -1} aria-label="Paginated lesson. Swipe up or down to turn the page." onFocusCapture={focus}>
      <article ref={columns} className="markdown reel-article reel-column-content">
        {content}
        <span ref={end} className="reel-page-end" aria-hidden="true" />
      </article>
      <span ref={spacer} className="reel-page-spacer" aria-hidden="true" />
    </div>
  </div>;
});
