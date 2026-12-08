"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const storageKey = "marcy-reading-layout";
const changeEvent = "marcy-reading-layout-change";
type Mode = "article" | "feed";
let temporaryMode: Mode | undefined;

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readMode(): Mode {
  if (temporaryMode) return temporaryMode;
  try {
    return localStorage.getItem(storageKey) === "feed" ? "feed" : "article";
  } catch {
    return "article";
  }
}

function defaultMode(): Mode {
  return "article";
}

function selectMode(mode: Mode) {
  try {
    localStorage.setItem(storageKey, mode);
  } catch {
    temporaryMode = mode;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export default function ReadingLayout({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(subscribe, readMode, defaultMode);

  return (
    <div className="reading-layout" data-reading-mode={mode}>
      <div className="reading-toolbar">
        <div className="reading-switch" role="group" aria-label="Reading layout">
          <button type="button" aria-pressed={mode === "article"} onClick={() => selectMode("article")}>
            Article
          </button>
          <button type="button" aria-pressed={mode === "feed"} onClick={() => selectMode("feed")}>
            Swipe feed
          </button>
        </div>
        {mode === "feed" && <p>Swipe or scroll to move through the lesson.</p>}
      </div>
      {children}
    </div>
  );
}
