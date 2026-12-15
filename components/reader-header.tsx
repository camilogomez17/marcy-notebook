"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import MatrixRain from "./MatrixRain";
import styles from "./terminal.module.css";

export default function ReaderHeader({
  slug,
  page,
}: {
  slug: string;
  page?: number;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const parent = page ? `/books/${slug}#page-${page}` : "/bookshelf";
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem(
      "command",
    ) as HTMLInputElement;
    const command = input.value.trim().toLowerCase();
    const number = command.replace(/^open\s+/, "");
    const lesson = /^\d+$/.test(number)
      ? document.getElementById("page-" + Number(number))?.querySelector("a")
      : null;
    if (command === "cd ..") router.push(parent);
    else if (command === "cd ~") router.push("/");
    else if (command === "ls") router.push("/bookshelf");
    else if (lesson) lesson.click();
    else {
      setError("Enter a lesson number, cd .. or cd ~");
      input.select();
      return;
    }
    input.value = "";
    setError("");
  }
  return (
    <>
      <div className={styles.wall}>
        <MatrixRain />
      </div>
      <header className="book-page-header">
        <div className="book-page-links">
          <Link href="/bookshelf">~/bookshelf</Link>
          {page && <Link href={parent}>Contents</Link>}
          <span>{page ? "less lesson-" + page + ".md" : "Open by number"}</span>
        </div>
        {page ? (
          <p>[marcy@arch {slug.length > 18 ? "book" : slug}]$</p>
        ) : (
          <form className={styles.prompt} onSubmit={submit}>
            <label htmlFor="lesson-command">[marcy@arch {slug.length > 18 ? "book" : slug}]$</label>
            <span>
              <input
                id="lesson-command"
                name="command"
                aria-label="Open lesson by number"
                placeholder=" "
                autoComplete="off"
                spellCheck={false}
              />
              <i aria-hidden="true" />
            </span>
            <button aria-label="Run command">↵</button>
          </form>
        )}
        {error && <p role="status">{error}</p>}
      </header>
    </>
  );
}
