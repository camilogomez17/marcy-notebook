"use client";

import Link from "next/link";
import { useNotebookRouter } from "./navigation";
import { useState, type FormEvent } from "react";
import MatrixRain from "./MatrixRain";
import styles from "./terminal.module.css";

type Props = {
  slug: string;
  page?: number;
  turn: (direction: -1 | 1) => void;
  toggleSpeech: () => void;
  speaking: boolean;
};

export default function ReaderPrompt({
  slug,
  page,
  turn,
  toggleSpeech,
  speaking,
}: Props) {
  const router = useNotebookRouter();
  const [message, setMessage] = useState("");
  const parent = page ? `/books/${slug}#page-${page}` : "/bookshelf";
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem(
      "command",
    ) as HTMLInputElement;
    const command = input.value.trim().toLowerCase();
    const number = command.replace(/^open\s+/, "");
    const lesson =
      !page && /^\d+$/.test(number)
        ? document.getElementById("page-" + Number(number))?.querySelector("a")
        : null;
    if (command === "cd ..") router.push(parent);
    else if (command === "cd ~") router.push("/");
    else if (command === "ls") router.push("/bookshelf");
    else if (command === "next") turn(1);
    else if (command === "prev") turn(-1);
    else if (command === "read") toggleSpeech();
    else if (lesson) lesson.click();
    else {
      setMessage(
        (page ? "" : "open <number> · ") + "next · prev · read · cd .. · cd ~",
      );
      input.select();
      return;
    }
    input.value = "";
    setMessage("");
    input.blur();
  }
  return (
    <>
      <div className={styles.wall}>
        <MatrixRain />
      </div>
      <footer className="reader-prompt">
        <div className="book-page-links">
          <Link prefetch={false} href="/bookshelf">
            ~/bookshelf
          </Link>
          {page ? (
            <Link prefetch={false} href={parent}>
              Contents
            </Link>
          ) : (
            <span>Open by number</span>
          )}
          <span>{speaking ? "read: on" : "help"}</span>
        </div>
        {message && <p role="status">{message}</p>}
        <form className={styles.prompt} onSubmit={submit}>
          <label htmlFor="lesson-command">
            [marcy@arch {slug.length > 12 ? "book" : slug}]$
          </label>
          <span>
            <input
              id="lesson-command"
              name="command"
              aria-label="Reader command"
              placeholder=" "
              enterKeyHint="go"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            <i aria-hidden="true" />
          </span>
        </form>
      </footer>
    </>
  );
}
