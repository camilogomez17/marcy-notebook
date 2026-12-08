"use client";

import { type ReactNode, useRef, useState } from "react";

export default function CodeBlock({ language, children }: { language: string; children: ReactNode }) {
  const code = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copyCode() {
    const snippet = code.current?.querySelector("code")?.textContent;
    if (snippet == null) return;
    try {
      await navigator.clipboard.writeText(snippet);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="code-block">
      <div className="code-block-bar">
        <span>{language}</span>
        {status === "failed" && <span role="status">Copy unavailable</span>}
        <button type="button" onClick={copyCode}>
          <span aria-live="polite">{status === "copied" ? "Copied" : "Copy code"}</span>
        </button>
      </div>
      <pre ref={code}>{children}</pre>
    </div>
  );
}
