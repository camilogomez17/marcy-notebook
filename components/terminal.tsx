"use client";

import { useContext } from "react";
import { Navigation } from "./navigation";
import Link from "next/link";
import { useNotebookRouter } from "./navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { resolveCommand, type Entry } from "@/lib/command";
import MatrixRain from "./MatrixRain";
import styles from "./terminal.module.css";

type Props = { rows: Entry[]; shelf?: boolean; query?: string };

export default function Terminal({ rows, shelf = false, query = "" }: Props) {
  const { status } = useContext(Navigation);
  const router = useNotebookRouter();
  const [message, setMessage] = useState("");
  const commandInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!query && window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 721px)").matches) commandInput.current?.focus();
  }, [query]);
  const prompt = shelf ? "[marcy@arch bookshelf]$" : "[marcy@arch ~]$";
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const field = event.currentTarget.elements.namedItem(
      "q",
    ) as HTMLInputElement;
    const value = field.value.trim();
    field.value = "";
    field.focus();
    if (value.toLowerCase() === "help") {
      setMessage(
        shelf
          ? "open <number> · grep <keywords> · ls · cd .."
          : "open <number or name> · cd bookshelf · ls",
      );
      return;
    }
    const url = resolveCommand(value, rows, shelf);
    if (!url) {
      setMessage("No matching selection. Type help for commands.");
      return;
    }
    setMessage("");
    if (url.startsWith("https://"))
      window.open(url, "_blank", "noopener,noreferrer");
    else router.push(url);
  }
  const form = (
    <form
      onSubmit={submit}
      action={shelf ? "/bookshelf" : undefined}
      className={styles.prompt}
    >
      <label htmlFor="command">{prompt}</label>
      <span>
        <input
          id="command"
          name="q"
          aria-label={
            shelf ? "Select a book or lesson, or search" : "Select a resource"
          }
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder=" "
          enterKeyHint="go"
          ref={commandInput}
        />
        <i aria-hidden="true" />
      </span>
    </form>
  );
  return (
    <main className={styles.screen} data-desktop-notebook>
      <div className={styles.wall}>
        <MatrixRain />
      </div>
      <section className={styles.shell}>
        <header>
          <h1>{shelf ? "Bookshelf" : "Arch Linux"}</h1>
          <span>marcy-notebook · tty1</span>
        </header>
        {shelf ? (
          <div className={styles.boot}>
            <p>[ OK ] Mounted /home/marcy/bookshelf</p>
          </div>
        ) : (
          <div className={styles.boot}>
            <p>[ OK ] Mounted /home/marcy</p>
            <p>[ OK ] Started Marcy Notebook</p>
            {status.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        )}
        <div className={styles.session}>
          <div className={styles.hint}>
            {shelf ? (
              <>
                <Link prefetch={false} href="/">
                  cd ..
                </Link>
                　
                <Link prefetch={false} href="/bookshelf">
                  ls
                </Link>
                　 Type a number or search lessons
              </>
            ) : (
              "Enter a number or name, then press Enter."
            )}
          </div>
          <div role="status">{message}</div>
          <p className={styles.listing}>
            {prompt}{" "}
            {query ? "grep " + query + " · " + rows.length + " matches" : "ls"}
          </p>
          {rows.length === 0 && <p>No results. Try another keyword.</p>}
          <nav aria-label={shelf ? "Curriculum" : "Resources"}>
            {rows.map(({ title, href, detail }, index) => {
              const content = (
                <>
                  <span>[{String(index + 1).padStart(2, "0")}]</span>
                  <strong>{title}</strong>
                  {detail && <small>{detail}</small>}
                </>
              );
              return href.startsWith("/") ? (
                <Link key={href} href={href} prefetch={false}>
                  {content}
                </Link>
              ) : (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {content}
                </a>
              );
            })}
          </nav>
          {form}
        </div>
      </section>
    </main>
  );
}
