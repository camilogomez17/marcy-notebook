import type { ReactNode } from "react";

type IconName = "browse" | "bookmark" | "share" | "up" | "down" | "close" | "copy" | "expand" | "collapse" | "collection";

export default function ReelIcon({ name, filled = false }: { name: IconName; filled?: boolean }) {
  const paths: Record<IconName, ReactNode> = {
    browse: <><path d="M5 5h14M5 12h14M5 19h14"/><path d="M8 3v4m8 3v4m-6 3v4"/></>,
    bookmark: <path d="M6 4h12v17l-6-4-6 4z" fill={filled ? "currentColor" : "none"}/>,
    share: <><path d="M12 15V3m-4 4 4-4 4 4"/><path d="M6 10H4v11h16V10h-2"/></>,
    up: <path d="m6 15 6-6 6 6"/>,
    down: <path d="m6 9 6 6 6-6"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    collection: <><path d="M4 5h9v15l-4.5-3L4 20z"/><path d="M16 5h4v15l-3-2"/></>,
    expand: <path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>,
    collapse: <path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></>,
  };
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
