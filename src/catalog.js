// The storefront's view of the catalog: every title we publish, which
// collection it sits in, which formats it comes in, and the hand-picked lists
// the home page and bookstore use (featured books, the spotlight, "where are
// you in your faith journey?").
//
// The books themselves live in src/books.js and the audiobooks in
// src/audiobooks.js. To add a book: add it there, then (optionally) add its id
// to the lists below. Nothing here invents facts about a book; a field that
// isn't known is simply left out.

import { BOOKS, JOURNALS, PLANNERS, COOKBOOKS, PUZZLES, bookUrl } from "./books.js";
import { AUDIOBOOKS, AUDIOBOOK_BY_ID, audiobookLength, audiobookOnSale } from "./audiobooks.js";

// Collections, in the order the bookstore lists them. `slug` is what appears
// in the URL: /books?category=journals
export const COLLECTIONS = [
  { slug: "journals", name: "Prayer Journals", singular: "Prayer journal", books: JOURNALS, blurb: "Ninety days at a time, with Scripture and room to write." },
  { slug: "planners", name: "Catholic Planners", singular: "Catholic planner", books: PLANNERS, blurb: "Your week and the Church year on the same page." },
  { slug: "guides", name: "Pocket Guides", singular: "Pocket guide", books: [...BOOKS].sort((a, b) => a.series - b.series), blurb: "Short, plain-language books, each on one honest question." },
  { slug: "puzzles", name: "Puzzles & Activities", singular: "Puzzle book", books: PUZZLES, blurb: "Word searches and crosswords through Scripture." },
  { slug: "cookbooks", name: "Catholic Cookbooks", singular: "Cookbook", books: COOKBOOKS, blurb: "Feast days and meatless Fridays at the family table." },
];

// A one-line description for a product card, where the catalog's own tagline
// is a question or is about the publisher rather than the book. Each is drawn
// from that book's subtitle and description in src/books.js.
const CARD_LINES = {
  "restless-journal": "A 90-day Catholic journal for honest questions, seasons of doubt, and a faith that goes deeper.",
  "feast-fast-2027": "Three-course feast-day menus and meatless Friday suppers for the 2027 Catholic year.",
};

// Actual interior pages we have on file, by book id. Add a book's pages here
// (files in public/previews/<id>/) and its gallery and "Preview the Pages"
// section appear by themselves. Never add a mock-up.
export const INTERIORS = {
  "five-minute-journal-marian": [
    { src: "/previews/five-minute-journal-marian/guide.png", width: 612, height: 864, label: "Receive the Day" },
    { src: "/previews/five-minute-journal-marian/morning.png", width: 612, height: 864, label: "Day 1 morning prayer" },
    { src: "/previews/five-minute-journal-marian/evening.png", width: 612, height: 864, label: "Day 1 evening examen" },
  ],
  "five-minute-journal-for-men": [
    { src: "/previews/five-minute-journal-for-men/guide.png", width: 612, height: 864, label: "Three Men to Pray With" },
    { src: "/previews/five-minute-journal-for-men/morning.png", width: 612, height: 864, label: "Day 1 morning prayer" },
    { src: "/previews/five-minute-journal-for-men/evening.png", width: 612, height: 864, label: "Day 1 evening examen" },
  ],
  "built-on-rock": [
    { src: "/previews/built-on-rock/01_identity_in_christ_300x300.png", width: 300, height: 300, label: "Week 1: Identity in Christ" },
    { src: "/previews/built-on-rock/02_known_by_the_father_300x300.png", width: 300, height: 300, label: "Day 1: Known by the Father" },
    { src: "/previews/built-on-rock/03_prayer_truth_action_300x300.png", width: 300, height: 300, label: "Prayer, truth, and action" },
  ],
};

function product(book, collection) {
  const audio = AUDIOBOOK_BY_ID[book.id] || null;
  const author = book.author || "M. B. Reston";
  return {
    id: book.id,
    book,
    title: book.title,
    subtitle: book.subtitle || "",
    author,
    collection,
    series: book.series || null,
    cover: book.cover,
    line: CARD_LINES[book.id] || book.tagline.en,
    description: book.description || "",
    url: `/books/${book.id}`,
    amazonUrl: bookUrl(book),
    audio: audio
      ? { ...audio, length: audiobookLength(audio.minutes), onSale: audiobookOnSale(audio) }
      : null,
    interiors: INTERIORS[book.id] || [],
  };
}

export const PRODUCTS = COLLECTIONS.flatMap((collection) => collection.books.map((book) => product(book, collection)));
export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
export const AUDIO_PRODUCTS = AUDIOBOOKS.map((audio) => PRODUCT_BY_ID[audio.id]);

const pick = (ids) =>
  ids.map((id) => {
    const p = PRODUCT_BY_ID[id];
    if (!p) throw new Error(`catalog: unknown book id "${id}"`);
    return p;
  });

// --- Hand-picked lists (edit these) ------------------------------------------

// The three covers in the home page hero, front to back.
export const HERO = pick(["ponder-and-keep-2027", "built-on-rock", "five-minute-journal"]);

// "Featured Books" on the home page. Not a best-seller list: it's our pick.
export const FEATURED = pick([
  "ponder-and-keep-2027",
  "five-minute-journal",
  "built-on-rock",
  "protestants",
  "leave-the-heavy-here",
  "raised-catholic",
  "feast-fast-2027",
  "search-the-word",
]);

// The full-width spotlight on the home page. Change `id` for a new season;
// `headline` and `points` should come from that book's own description.
export const SPOTLIGHT = {
  product: PRODUCT_BY_ID["ponder-and-keep-2027"],
  eyebrow: "Featured for 2027",
  headline: "What will you carry home from Sunday Mass?",
  body: "Ponder & Keep brings the Church year into your daily plans. Keep the Sunday Gospel beside your to-do list, mark a feast or a First Friday, and make a little room for the people God has placed in your care.",
  points: [
    "12 two-page monthly calendars and 53 weekly spreads",
    "Feast days, saints' memorials, and liturgical colors",
    "Rosary and Scripture trackers, with First Friday reminders",
    "Pocket guides to the Rosary, Confession, and Lenten fasting",
  ],
};

// "Where are you in your faith journey?" Each intention lists the books that
// fit it, best first. `slug` appears in the URL: /books?intent=daily-prayer
export const INTENTS = [
  { slug: "daily-prayer", label: "I want to build a daily prayer habit.", short: "Building a daily prayer habit", ids: ["five-minute-journal", "five-minute-journal-marian", "five-minute-journal-for-men", "leave-the-heavy-here", "restless-journal", "ponder-and-keep-2027"] },
  { slug: "catholic-teaching", label: "I want to understand Catholic teaching.", short: "Understanding Catholic teaching", ids: ["is-that-what-jesus-meant", "jesus-taught", "the-point", "protestants", "confess-priest", "idolatry", "seven-sins-seven-virtues"] },
  { slug: "husband-father", label: "I want to grow as a Catholic husband or father.", short: "Growing as a Catholic husband or father", ids: ["built-on-rock", "five-minute-journal-for-men", "liturgical-planner-2027", "the-goal"] },
  { slug: "family", label: "I want to bring faith into my family.", short: "Bringing faith into your family", ids: ["the-goal", "feast-fast-2027", "search-the-word", "sign-of-the-cross-word", "hate-sin"] },
  { slug: "returning", label: "I am returning to the Catholic Church.", short: "Returning to the Catholic Church", ids: ["raised-catholic", "confess-priest", "online-mass", "sinner-mirror", "restless-journal"] },
  { slug: "gift", label: "I am looking for a meaningful Catholic gift.", short: "A meaningful Catholic gift", ids: ["ponder-and-keep-2027", "five-minute-journal", "five-minute-journal-marian", "five-minute-journal-for-men", "built-on-rock", "leave-the-heavy-here", "feast-fast-2027", "search-the-word"] },
].map((intent) => ({ ...intent, products: pick(intent.ids) }));

export function intentsFor(id) {
  return INTENTS.filter((intent) => intent.ids.includes(id));
}

// Up to `count` other titles to show under a book: the rest of its collection
// first, then books that share one of its intentions.
export function relatedTo(p, count = 4) {
  const seen = new Set([p.id]);
  const out = [];
  const add = (list) => {
    for (const other of list) {
      if (out.length >= count) return;
      if (seen.has(other.id)) continue;
      seen.add(other.id);
      out.push(other);
    }
  };
  const sameShelf = PRODUCTS.filter((o) => o.collection.slug === p.collection.slug);
  if (p.series) sameShelf.sort((a, b) => Math.abs(a.series - p.series) - Math.abs(b.series - p.series));
  add(intentsFor(p.id).flatMap((intent) => intent.products).filter((o) => o.collection.slug !== p.collection.slug).slice(0, 1));
  add(sameShelf);
  add(intentsFor(p.id).flatMap((intent) => intent.products));
  add(FEATURED);
  return out;
}
