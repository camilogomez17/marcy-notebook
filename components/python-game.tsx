"use client";

import { useContext, useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import StudyNav from "./study-nav";
import { Navigation } from "./navigation";
import { challenges, freshRun, readRun, scoreRun, swipeChoice, type Run } from "@/lib/python-game";
import { lessonHref } from "@/lib/notebook";

const storageKey = "marcy-python-path-v1";

export default function PythonGame() {
  const { mobile } = useContext(Navigation);
  const [run, setRun] = useState<Run>(freshRun);
  const [ready, setReady] = useState(false);
  const [drag, setDrag] = useState(0);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const score = scoreRun(run.answers);
  const finished = run.answers.length === challenges.length && !run.reviewing;
  const index = run.answers.length - Number(run.reviewing);
  const card = challenges[index];
  const answer = run.answers[index];
  const rank = score.correct >= 17 ? "Python developer" : score.correct >= 10 ? "Python apprentice" : score.correct >= 5 ? "Code explorer" : "Fellow";

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try { setRun(readRun(localStorage.getItem(storageKey))); } catch { /* private browsing */ }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify(run)); } catch { /* play without saving */ }
  }, [run, ready]);

  function choose(choice: 0 | 1) {
    setDrag(0);
    if (!ready) return;
    setRun(current => current.reviewing || current.answers.length >= challenges.length ? current : { answers: [...current.answers, choice], reviewing: true });
  }
  function advance() { setRun(current => ({ ...current, reviewing: false })); }
  function begin(event: PointerEvent<HTMLElement>) {
    if (!ready || run.reviewing || !event.isPrimary || event.button !== 0 || (event.target instanceof Element && event.target.closest("button, a"))) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLElement>) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > Math.abs(dy)) setDrag(Math.max(-160, Math.min(160, dx)));
    else setDrag(0);
  }
  function end(event: PointerEvent<HTMLElement>) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    setDrag(0);
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const choice = swipeChoice(dx, dy);
    if (choice !== null) choose(choice);
  }
  function cancel() { pointer.current = null; setDrag(0); }
  function key(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || (event.target instanceof Element && event.target.closest("button, a"))) return;
    if (!run.reviewing && !finished && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault(); choose(event.key === "ArrowLeft" ? 0 : 1);
    } else if (run.reviewing && event.key === "Enter") { event.preventDefault(); advance(); }
  }

  return <main className="study-screen game-screen">
    <StudyNav mode="game" />
    <section className="study-shell game-shell" onKeyDown={key} tabIndex={0} aria-label="Python Path game">
      <header className="study-heading">
        <div><p className="study-kicker">Developer training</p><h1>Python Path</h1></div>
        <span className="study-rank">{rank}</span>
      </header>
      <div className="game-stats" aria-label="Your progress">
        <div><span>XP</span><strong>{score.xp}</strong></div>
        <div><span>Streak</span><strong>{score.streak}</strong></div>
        <div><span>Accuracy</span><strong>{score.accuracy}%</strong></div>
      </div>
      <div className="study-progress"><span>Challenges</span><progress max={challenges.length} value={run.answers.length} /><span>{run.answers.length}/{challenges.length}</span></div>
      {!ready ? <p role="status" className="study-empty">Loading your progress…</p> : finished ? <div className="game-result">
        <p className="study-kicker">Training complete</p><h2>{rank}</h2>
        <p>You answered {score.correct} of {challenges.length} correctly and earned {score.xp} XP.</p>
        <p>{score.correct >= 17 ? "Great work. Keep practicing with real projects." : "Review the lessons and try again to strengthen your Python fundamentals."}</p>
        <button className="study-primary" onClick={() => setRun(freshRun)}>Play again</button>
        <Link className="study-secondary" href="/reels" prefetch={false}>Continue studying →</Link>
      </div> : card && <>
        <div className="game-card-space">
          <article key={index} className={`game-card ${run.reviewing ? "game-review" : ""}`} onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel} style={drag ? { transform: `translateX(${drag}px) rotate(${drag / 24}deg)` } : undefined}>
            <div className="game-card-meta"><span>{card.topic}</span><span>{index + 1} / {challenges.length}</span></div>
            <h2>{card.prompt}</h2>
            {card.code && <pre><code>{card.code}</code></pre>}
            {run.reviewing ? <div className={`game-feedback ${answer === card.correct ? "correct" : "incorrect"}`} role="status">
              <strong>{answer === card.correct ? "Correct! +10 XP" : "Not quite"}</strong>
              <p>Answer: {card.choices[card.correct]}</p><p>{card.explanation}</p>
              <Link href={mobile ? `/reels?lesson=${encodeURIComponent(card.lesson)}` : lessonHref(card.lesson)} prefetch={false}>Review lesson ↗</Link>
            </div> : <p className="game-gesture" aria-hidden="true">{drag < -25 ? `← ${card.choices[0]}` : drag > 25 ? `${card.choices[1]} →` : "← Swipe to choose →"}</p>}
          </article>
        </div>
        {run.reviewing ? <button className="study-primary" onClick={advance}>{run.answers.length === challenges.length ? "See results" : "Next challenge →"}</button> : <div className="game-choices">
          <button onClick={() => choose(0)}><span>← LEFT</span><strong>{card.choices[0]}</strong></button>
          <button onClick={() => choose(1)}><span>RIGHT →</span><strong>{card.choices[1]}</strong></button>
        </div>}
        <p className="study-hint">{run.reviewing ? "Study the explanation before continuing." : "Swipe the card left or right, or tap an answer."}</p>
      </>}
    </section>
  </main>;
}
