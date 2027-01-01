// Tests for the questions the home page opens with (src/homeQuestions.js).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { HOME_QUESTIONS, HOME_SHORTS, QUESTION_COUNT, buildHomeQuestions } from "../src/homeQuestions.js";
import { TOPICS } from "../content/topics.js";
import { SHORT_ANSWERS } from "../content/short-answers.js";
import { BOOKS, JOURNALS, PLANNERS, COOKBOOKS, PUZZLES } from "../src/books.js";
import { renderSite } from "../scripts/site-pages.mjs";

const ownIds = new Set([...BOOKS, ...JOURNALS, ...PLANNERS, ...COOKBOOKS, ...PUZZLES].map((b) => b.id));

test("every question page has a short answer, and none is left over", () => {
  assert.deepEqual(Object.keys(SHORT_ANSWERS).sort(), TOPICS.map((t) => t.slug).sort());
  assert.equal(QUESTION_COUNT, TOPICS.length);
});

test("each home question shows an answer, a source to check and one of our books", () => {
  assert.equal(HOME_QUESTIONS.length, HOME_SHORTS.length);
  assert.ok(HOME_QUESTIONS.length >= 4 && HOME_QUESTIONS.length <= 8, "keep the home list short");
  for (const q of HOME_QUESTIONS) {
    const topic = TOPICS.find((t) => t.short === q.short);
    assert.ok(topic, `${q.short}: not a question page`);
    assert.equal(q.question, topic.question);
    assert.equal(q.url, `/questions/${topic.slug}`);
    assert.ok(q.answer.length > 150 && !/\[\[|\]\]/.test(q.answer), `${q.short}: answer text has no citation marks`);
    assert.ok(q.sources.length >= 1, `${q.short}: its short answer cites no source, so it can't be on the home page`);
    for (const s of q.sources) assert.match(s.href, /^(https:\/\/bible\.usccb\.org\/bible\/|\/api\/source\?ccc=\d+$)/);
    assert.ok(q.book && ownIds.has(q.book.id), `${q.short}: needs one of our own books`);
    assert.ok(topic.books.includes(q.book.id), `${q.short}: book is one of the topic's picks`);
    assert.ok(q.book.cover && q.book.url.includes("amazon."), `${q.short}: book has a cover and an Amazon link`);
  }
});

test("the home list doesn't show the same book twice when a topic has another pick", () => {
  const ids = HOME_QUESTIONS.map((q) => q.book.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.throws(() => buildHomeQuestions(["not-a-topic"]), /not in content\/topic-index/);
});

test("Ask a Question is one tap away on every page, and old links to it still work", () => {
  const site = renderSite();
  for (const file of ["index.html", "questions.html", "books.html", "404.html", "books/built-on-rock.html"]) {
    assert.match(site[file], /<a class="tool-link" href="\/ask"/, `${file}: header link`);
    assert.match(site[file], /<a href="\/ask">Ask a question<\/a>/, `${file}: footer link`);
  }
  // The app used to live at /. Links that hand it a question (?q=, ?from=),
  // a language (?lang=) or Reel Studio (?reel=) are sent on to /ask.
  const home = site["index.html"];
  for (const key of ["q", "from", "lang", "reel"]) assert.ok(home.includes(`p.has("${key}")`), `home forwards ?${key}=`);
  assert.ok(home.includes('l.replace("/ask"+l.search)'));
  const reel = fs.readFileSync(new URL("../public/reel/index.html", import.meta.url), "utf8");
  assert.ok(reel.includes("'/ask?reel=1"));
});

test("the answer-level buttons sit with the question box, and Reel Studio still finds them", () => {
  const app = fs.readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
  const header = app.slice(app.indexOf("<header"), app.indexOf("</header>"));
  const footer = app.slice(app.indexOf("<footer"), app.indexOf("</footer>"));
  assert.ok(!header.includes("AUDIENCES.map"), "levels are no longer in the header");
  assert.match(footer, /data-rf-levels="true"/);
  assert.match(header, /href="\/books" data-rf-books="true"/, "Books & Journals is a labelled link in the header");
  const reel = fs.readFileSync(new URL("../public/reel/index.html", import.meta.url), "utf8");
  assert.match(reel, /\[data-rf-levels\] button/);
});
