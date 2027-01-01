// Tests for the storefront: the home page, the bookstore, product pages and
// the curated lists in src/catalog.js.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PRODUCTS, PRODUCT_BY_ID, AUDIO_PRODUCTS, COLLECTIONS, HERO, FEATURED, SPOTLIGHT, INTENTS, INTERIORS, intentsFor, relatedTo } from "../src/catalog.js";
import { BOOKS, JOURNALS, PLANNERS, COOKBOOKS, PUZZLES, bookUrl } from "../src/books.js";
import { AUDIOBOOKS } from "../src/audiobooks.js";
import { EVENTS, SHELVES } from "../api/_counter.js";
import { renderSite } from "../scripts/site-pages.mjs";
import { imageSize } from "../scripts/image-size.mjs";

const ownBooks = [...BOOKS, ...JOURNALS, ...PLANNERS, ...COOKBOOKS, ...PUZZLES];
const site = renderSite();
const exists = (publicPath) => fs.existsSync(new URL(`../public${publicPath}`, import.meta.url));

test("the catalog holds every book exactly once, in a collection, with a real cover", () => {
  assert.equal(PRODUCTS.length, ownBooks.length);
  assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, PRODUCTS.length);
  for (const book of ownBooks) {
    const p = PRODUCT_BY_ID[book.id];
    assert.ok(p, `${book.id} is in the catalog`);
    assert.ok(COLLECTIONS.includes(p.collection));
    assert.ok(exists(p.cover), `${p.cover} is missing`);
    const size = imageSize(p.cover);
    assert.ok(size.width > 200 && size.height > size.width, `${p.cover}: a portrait cover`);
    assert.equal(p.amazonUrl, bookUrl(book), `${book.id}: the Amazon link keeps its affiliate tracking`);
    assert.ok(p.line.length > 40, `${book.id}: a one-line description`);
    assert.ok(intentsFor(book.id).length >= 1, `${book.id}: fits at least one "where are you in your faith journey?" intention`);
    assert.ok(relatedTo(p, 4).length === 4 && !relatedTo(p, 4).includes(p));
  }
  assert.equal(AUDIO_PRODUCTS.length, AUDIOBOOKS.length);
});

test("curated lists only name real books, and the counters know every shelf", () => {
  assert.deepEqual(HERO.map((p) => p.id), ["ponder-and-keep-2027", "built-on-rock", "five-minute-journal"]);
  assert.ok(FEATURED.length === 4 || FEATURED.length === 8, "featured books fill whole rows of four");
  assert.equal(new Set(FEATURED).size, FEATURED.length);
  assert.ok(SPOTLIGHT.product && SPOTLIGHT.points.length >= 3);
  assert.equal(INTENTS.length, 6);
  for (const intent of INTENTS) {
    assert.ok(intent.products.length >= 3, `${intent.slug}: at least three books`);
    assert.ok(SHELVES.includes(intent.slug), `${intent.slug}: add it to SHELVES in api/_counter.js`);
  }
  for (const c of COLLECTIONS) assert.ok(SHELVES.includes(c.slug), `${c.slug}: add it to SHELVES in api/_counter.js`);
  for (const event of ["product_view", "category", "search", "preview", "sample", "amazon", "audiobook", "signup"]) assert.ok(EVENTS[event], `${event} is counted`);
  for (const [id, pages] of Object.entries(INTERIORS)) {
    assert.ok(PRODUCT_BY_ID[id], `${id}: interior pages belong to a real book`);
    for (const img of pages) {
      assert.ok(exists(img.src), `${img.src} is missing`);
      assert.deepEqual({ width: img.width, height: img.height }, imageSize(img.src));
    }
  }
});

test("the home page opens on books and a way to shop, in the order asked for", () => {
  const html = site["index.html"];
  assert.match(html, /<h1>Make room for what matters most\.<\/h1>/);
  assert.match(html, /<a class="btn" href="\/books">Shop the Collection<\/a>/);
  assert.match(html, /<a class="btn btn-outline" href="\/questions">Explore Catholic Questions<\/a>/);
  for (const p of HERO) assert.ok(html.includes(`class="hero-book hero-book-`) && html.includes(`src="${p.cover}"`), `${p.id} in the hero`);
  const order = ["Shop by collection", "Featured Books", "Where are you in your faith journey?", 'id="spotlight-title"', "Faith begins with honest questions.", 'id="about"', "A little more faith in your inbox."];
  const at = order.map((text) => html.indexOf(text));
  assert.ok(at.every((n) => n > 0), `every section is present: ${at}`);
  assert.deepEqual([...at].sort((a, b) => a - b), at, "sections are in order");
  for (const c of COLLECTIONS) assert.ok(html.includes(`href="/books?category=${c.slug}"`), `${c.slug} collection`);
  assert.ok(html.includes('href="/books?format=audiobook"'));
  for (const intent of INTENTS) assert.ok(html.includes(intent.label.replace(/&/g, "&amp;")), intent.slug);
  for (const p of FEATURED) assert.ok(html.includes(`data-rf-book="${p.id}" data-rf-from="home-featured"`), `${p.id} can be bought from the home page`);
  // Every free answer comes before the book suggested under it.
  for (const faq of html.split('<details class="faq"').slice(1)) {
    assert.ok(faq.indexOf('class="faq-answer"') > 0 && faq.indexOf('class="faq-answer"') < faq.indexOf('class="faq-book"'));
    assert.match(faq, /class="source-chips"/);
  }
  assert.match(html, /data-rf-newsletter="home"/);
  assert.match(html, /"@type":"WebSite"/);
});

test("every product page has the book, its formats and honest details", () => {
  for (const p of PRODUCTS) {
    const html = site[`books/${p.id}.html`];
    assert.ok(html.includes(`href="${p.amazonUrl.replace(/&/g, "&amp;")}"`), `${p.id}: Buy on Amazon goes straight to the listing`);
    assert.match(html, /data-primary-buy>Buy on Amazon<\/a>/);
    assert.match(html, /data-buy-bar hidden/, `${p.id}: sticky buy bar for phones`);
    for (const heading of ["Who This Book Is For", "Product Details", "You May Also Enjoy"]) assert.ok(html.includes(`>${heading}</h2>`), `${p.id}: ${heading}`);
    assert.equal(html.includes(">What's Inside</h2>"), Boolean(p.description), `${p.id}: What's Inside only when we have a description`);
    assert.equal(html.includes(">Preview the Pages</h2>"), p.interiors.length > 0, `${p.id}: previews only when real pages exist`);
    assert.equal(html.includes(">Look Inside "), p.interiors.length > 0);
    if (p.audio) {
      assert.ok(html.includes(">Buy Audiobook</a>") && html.includes(">Listen to a Sample</p>"), `${p.id}: audiobook labels`);
      assert.ok(html.includes(`href="${p.audio.buyUrl}"`) && /^https:\/\/payhip\.com\/b\//.test(p.audio.buyUrl), `${p.id}: existing checkout link kept`);
    } else {
      assert.ok(!html.includes("Buy Audiobook"), `${p.id}: no audiobook offered`);
    }
    // We don't know prices, page counts or ratings, so none may appear as facts.
    assert.doesNotMatch(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "").replace(/<div class="book-description">[\s\S]*?<\/div>/, ""), /\$\d|★|out of 5|best.?seller|\breviews?\b/i, `${p.id}: no invented price, rating or sales claim`);
  }
});

test("pages ship the shared design system: fonts, styles, light by default", () => {
  for (const file of ["index.html", "books.html", "books/the-goal.html", "questions.html", "privacy.html"]) {
    const html = site[file];
    assert.match(html, /<html lang="en" data-theme="light">/, `${file}: light unless the visitor chose dark`);
    assert.ok(html.includes('localStorage.getItem("restless-theme")'), `${file}: keeps a saved light/dark choice`);
    for (const m of html.matchAll(/(?:href|src)="(\/(?:fonts|covers|previews|audio|brand)\/[^"?]+)/g)) assert.ok(exists(m[1]), `${file}: ${m[1]} is missing`);
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      if (m[0].includes("data-lightbox-img")) continue;
      assert.match(m[0], /\bwidth="\d+" height="\d+"/, `${file}: image without dimensions (layout shift): ${m[0].slice(0, 80)}`);
      assert.match(m[0], /\balt="/, `${file}: image without alt`);
    }
  }
  const css = fs.readFileSync(new URL("../public/fonts/fonts.css", import.meta.url), "utf8");
  for (const m of css.matchAll(/url\("([^"]+)"\)/g)) assert.ok(exists(m[1]), `${m[1]} is missing`);
  for (const family of ["Cormorant Garamond", "Libre Baskerville", "Inter"]) assert.ok(css.includes(`"${family}"`));
  assert.ok(exists("/store.js") && exists("/site.css"));
});
