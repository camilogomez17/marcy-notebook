import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { challenges, freshRun, readRun, scoreRun, swipeChoice } from "../lib/python-game.ts";
import { splitLesson, reelSwipeDirection, reelsForBook } from "../lib/study-reels.ts";

test("every challenge links to a real curriculum file and has two distinct answers", () => {
  assert.equal(challenges.length, 20);
  for (const card of challenges) {
    assert.ok(existsSync(`content/lessons/${card.lesson}.md`));
    assert.equal(card.choices.length, 2);
    assert.notEqual(card.choices[0], card.choices[1]);
    assert.ok(card.correct === 0 || card.correct === 1);
    assert.ok(card.explanation);
  }
});

test("game scoring counts correct choices, XP, accuracy and current streak", () => {
  assert.deepEqual(scoreRun([]), { correct: 0, xp: 0, accuracy: 0, streak: 0 });
  assert.deepEqual(scoreRun([0, 0, 0]), { correct: 2, xp: 20, accuracy: 67, streak: 1 });
  assert.deepEqual(scoreRun(challenges.map(card => card.correct)), { correct: 20, xp: 200, accuracy: 100, streak: 20 });
});

test("saved runs validate choices and review state", () => {
  const run = { answers: [0, 1], reviewing: true };
  assert.deepEqual(readRun(JSON.stringify(run)), run);
  for (const value of [null, "{", '{"answers":[2],"reviewing":true}', '{"answers":[],"reviewing":true}', JSON.stringify({ answers: Array(21).fill(0), reviewing: false })]) assert.deepEqual(readRun(value), freshRun);
});

test("horizontal swipe chooses the matching direction but ignores short or vertical drags", () => {
  assert.equal(swipeChoice(-90, 10), 0);
  assert.equal(swipeChoice(90, 20), 1);
  assert.equal(swipeChoice(40, 0), null);
  assert.equal(swipeChoice(70, 90), null);
});

test("reels retain headings, code fences and chronological lesson order", () => {
  const markdown = "# Lesson\n\n## One\nParagraph.\n```python\n## comment\nprint(1)\n```\n\n## Two\nMore text.";
  assert.deepEqual(splitLesson(markdown), ["## One\nParagraph.\n```python\n## comment\nprint(1)\n```", "## Two\nMore text."]);
  const book = { pages: [{ title: "A", slug: "a" }, { title: "B", slug: "b" }] };
  const reels = reelsForBook(book, { a: markdown, b: "# B\n\nRead this." });
  assert.deepEqual(reels.map(r => [r.lesson.slug, r.part]), [["a", 0], ["a", 1], ["b", 0]]);
});

test("vertical swipe advances only from the appropriate content edge", () => {
  const top = { top: true, bottom: false }, bottom = { top: false, bottom: true }, middle = { top: false, bottom: false };
  assert.equal(reelSwipeDirection(10, -90, bottom, bottom), 1);
  assert.equal(reelSwipeDirection(10, 90, top, top), -1);
  assert.equal(reelSwipeDirection(0, -90, middle, bottom), 0);
  assert.equal(reelSwipeDirection(90, -30, bottom, bottom), 0);
  assert.equal(reelSwipeDirection(0, 20, top, top), 0);
});

test("mobile routing exposes the game and reels instead of desktop screens", async () => {
  const { mobileStudyUrl, reelTarget } = await import("../lib/mobile-study.ts");
  const origin = "https://notebook.example";
  assert.equal(mobileStudyUrl(new URL("/", origin)).pathname, "/game");
  assert.equal(mobileStudyUrl(new URL("/bookshelf?q=python", origin)).pathname, "/reels");
  const lesson = mobileStudyUrl(new URL("/learn/python/example#key-terms", origin));
  assert.equal(lesson.pathname, "/reels");
  assert.deepEqual(reelTarget(lesson.search), { book: "", lesson: "python/example", part: 0 });
  const book = mobileStudyUrl(new URL("/books/python", origin));
  assert.deepEqual(reelTarget(book.search), { book: "python", lesson: "", part: 0 });
  assert.equal(mobileStudyUrl(new URL("/game", origin)).pathname, "/game");
  assert.equal(mobileStudyUrl(new URL("/reels?book=python", origin)).search, "?book=python");
  assert.equal(reelTarget(""), null);
});

test("bookmarks save individual sections, deduplicate and remove the right section", async () => {
  const { readReelBookmarks, toggleReelBookmark, findReelIndex } = await import("../lib/study-reels.ts");
  const base = { book: "python", lesson: "example", title: "Example", bookTitle: "Python" };
  const first = { ...base, part: 0 }, second = { ...base, part: 1 };
  assert.deepEqual(toggleReelBookmark([], first), [first]);
  assert.deepEqual(toggleReelBookmark([first], second), [second, first]);
  assert.deepEqual(toggleReelBookmark([second, first], first), [second]);
  assert.deepEqual(readReelBookmarks(JSON.stringify([first, first, second, { ...base, part: -1 }, null])), [first, second]);
  assert.deepEqual(readReelBookmarks("broken json"), []);
  const reels = [{ lesson: { slug: "other" }, part: 0 }, { lesson: { slug: "example" }, part: 0 }, { lesson: { slug: "example" }, part: 1 }];
  assert.equal(findReelIndex(reels, second), 2);
  assert.equal(findReelIndex(reels, { ...first, part: 99 }), 1);
});

test("shared reel links restore the exact lesson part", async () => {
  const { reelSectionUrl, reelTarget } = await import("../lib/mobile-study.ts");
  const position = { book: "python", lesson: "module/example", part: 4 };
  const url = new URL(reelSectionUrl("https://notebook.example", position));
  assert.equal(url.pathname, "/reels");
  assert.deepEqual(reelTarget(url.search), position);
  assert.equal(reelTarget("?lesson=example&part=-4").part, 0);
  assert.equal(reelTarget("?lesson=example&part=hello").part, 0);
});

test("page counts and turns follow real section boundaries without skipping content", async () => {
  const { reelPageCount, clampReelScreen, nextReelScreen } = await import("../lib/study-reels.ts");
  assert.equal(reelPageCount(0, 320), 1);
  assert.equal(reelPageCount(640, 320), 3);
  assert.equal(reelPageCount(639.5, 320), 3);
  assert.equal(reelPageCount(20, 0), 1);
  assert.equal(clampReelScreen(Number.MAX_SAFE_INTEGER, 4), 3);
  assert.deepEqual(nextReelScreen(0, 0, 3, 4, 1), { section: 0, screen: 1 });
  assert.deepEqual(nextReelScreen(0, 2, 3, 4, 1), { section: 1, screen: 0 });
  assert.deepEqual(nextReelScreen(2, 0, 3, 4, -1), { section: 1, screen: Number.MAX_SAFE_INTEGER });
  assert.deepEqual(nextReelScreen(2, 2, 3, 4, -1), { section: 2, screen: 1 });
  assert.equal(nextReelScreen(0, 0, 3, 4, -1), null);
  assert.equal(nextReelScreen(3, 2, 3, 4, 1), null);
});
