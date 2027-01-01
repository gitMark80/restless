// Builds the crawlable pages of restless.faith as static HTML:
//   /                     home: the storefront (src/catalog.js picks what it shows)
//   /books                the bookstore: every title, with search and filters
//   /books/<id>           one product page per book in src/books.js
//   /questions            hub of answered questions
//   /questions/<slug>     one page per topic in content/topics.js
//   /privacy              short privacy note
//   /404.html             friendly not-found page
//   /sitemap.xml
// Called by the Vite plugin in vite.config.js on every build. Pages share
// public/site.css, public/rf.js (analytics, newsletter) and public/store.js
// (menus, bookstore filters, image gallery) and need no JavaScript to read or
// to buy. The Ask a Question app is separate: ask.html + src/App.jsx.

import { TOPICS, TOPIC_BY_SLUG, SITE, topicUrl } from "../content/topics.js";
import { parseRef, refsIn, stripRefs } from "../content/refs.js";
import { BOOKS, JOURNALS, PLANNERS, COOKBOOKS, PUZZLES, RECOMMENDED, BOOKS_TEXT, bookUrl } from "../src/books.js";
import { COLLECTIONS, PRODUCTS, PRODUCT_BY_ID, AUDIO_PRODUCTS, HERO, FEATURED, SPOTLIGHT, INTENTS, intentsFor, relatedTo } from "../src/catalog.js";
import { HOME_QUESTIONS } from "../src/homeQuestions.js";
import { imageSize } from "./image-size.mjs";

const OWN_BOOKS = [...JOURNALS, ...PLANNERS, ...COOKBOOKS, ...PUZZLES, ...BOOKS];
const ALL_BOOKS = [...OWN_BOOKS, ...RECOMMENDED];
const BOOK_BY_ID = Object.fromEntries(ALL_BOOKS.map((b) => [b.id, b]));
const OWN_IDS = new Set(OWN_BOOKS.map((b) => b.id));
const UPDATED = "2026-10-23";
const BOOKS_UPDATED = "2026-11-09";
const CATALOG_UPDATED = OWN_BOOKS.reduce((latest, book) => book.dateModified > latest ? book.dateModified : latest, BOOKS_UPDATED);
const ASSET_VERSION = "10"; // bump to bust caches of site.css, rf.js, store.js and the fonts

// --- text helpers -------------------------------------------------------------

export { parseRef };

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Inline markup → HTML: [[ref]], **bold**, [label](@slug | /path | https://…)
export function inline(text) {
  let html = esc(text);
  html = html.replace(/\[\[([^\]]+)\]\]/g, (whole, ref) => {
    const r = parseRef(ref);
    if (!r) throw new Error(`Bad citation: ${ref}`);
    const rel = r.kind === "ccc" ? "noopener nofollow" : "noopener";
    return `<a class="cite" href="${esc(r.href)}" target="_blank" rel="${rel}">${esc(r.label)}</a>`;
  });
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (whole, label, target) => {
    if (target.startsWith("@")) {
      const topic = TOPIC_BY_SLUG[target.slice(1)];
      if (!topic) throw new Error(`Unknown topic link: ${target}`);
      return `<a href="${topicUrl(topic)}" data-rf-related="${esc(topic.short)}">${label}</a>`;
    }
    const external = /^https?:/.test(target);
    return `<a href="${esc(target)}"${external ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
  });
  return html;
}

function blockHtml(block) {
  if (block.h) return `<h2>${inline(block.h)}</h2>`;
  if (block.p) return `<p>${inline(block.p)}</p>`;
  if (block.ul) return `<ul>${block.ul.map((i) => `<li>${inline(i)}</li>`).join("")}</ul>`;
  if (block.ol) return `<ol>${block.ol.map((i) => `<li>${inline(i)}</li>`).join("")}</ol>`;
  if (block.table) {
    const { head, rows } = block.table;
    return `<div class="table-wrap" role="region" aria-label="${esc(head[0])}" tabindex="0"><table><thead><tr>${head
      .map((h) => `<th scope="col">${esc(h)}</th>`)
      .join("")}</tr></thead><tbody>${rows
      .map((row) => `<tr>${row.map((cell, i) => (i === 0 ? `<th scope="row">${inline(cell)}</th>` : `<td>${inline(cell)}</td>`)).join("")}</tr>`)
      .join("")}</tbody></table></div>`;
  }
  throw new Error(`Unknown block: ${JSON.stringify(block).slice(0, 80)}`);
}

export function topicText(topic) {
  return [topic.answer, ...topic.body.flatMap((b) => b.p ? [b.p] : b.h ? [b.h] : b.ul || b.ol || (b.table ? b.table.rows.flat() : []))];
}

export function topicSources(topic) {
  const seen = new Set();
  const bible = [];
  const ccc = [];
  for (const text of topicText(topic)) {
    for (const ref of refsIn(text)) {
      if (seen.has(ref)) continue;
      seen.add(ref);
      const r = parseRef(ref);
      if (!r) throw new Error(`Bad citation in ${topic.slug}: ${ref}`);
      (r.kind === "ccc" ? ccc : bible).push(r);
    }
  }
  ccc.sort((a, b) => a.sort - b.sort);
  return { bible, ccc };
}

export function askHref(question, from) {
  const params = new URLSearchParams();
  if (question) params.set("q", question);
  if (from) params.set("from", from);
  const query = params.toString();
  return query ? `/ask?${query}` : "/ask";
}

// --- layout -----------------------------------------------------------------

const ICON = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">`;
const ICONS = {
  arrow: `${ICON}<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`,
  theme: `${ICON}<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor" stroke="none"/></svg>`,
  close: `${ICON}<path d="M6 6l12 12M18 6 6 18"/></svg>`,
  prev: `${ICON}<path d="m14 6-6 6 6 6"/></svg>`,
  next: `${ICON}<path d="m10 6 6 6-6 6"/></svg>`,
};

const YOUTUBE_URL = "https://www.youtube.com/@restlessfaithmedia";
const FACEBOOK_URL = "https://www.facebook.com/share/1SVyLegdHN/?mibextid=wwXIfr";
const CONTACT_EMAIL = "hello@restless.faith";

// The main navigation, used by the header, the mobile menu and the footer.
const NAV = [
  { href: "/books", label: "Shop Books", key: "books" },
  { href: "/books?category=journals,planners", label: "Journals & Planners", key: "journals" },
  { href: "/books?format=audiobook", label: "Audiobooks", key: "audiobooks" },
  { href: "/questions", label: "Catholic Questions", key: "questions" },
  { href: "/#about", label: "About", key: "about" },
];

function head({ title, description, path, type = "website", jsonLd = [], noindex = false, image = "/social-card.png", imageAlt = "Restless.faith — Catholic answers for modern questions", preloadImage = "" }) {
  const url = `${SITE}${path}`;
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">`}
<meta name="theme-color" content="#FAF8F3">
<meta property="og:site_name" content="Restless.faith">
<meta property="og:type" content="${type}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}${esc(image)}">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}${esc(image)}">
<link rel="icon" type="image/png" sizes="32x32" href="/brand/icon-32.png">
<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<script>try{var t=localStorage.getItem("restless-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="preload" href="/fonts/cormorant-garamond-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${preloadImage ? `<link rel="preload" href="${esc(preloadImage)}" as="image" fetchpriority="high">` : ""}
<link rel="stylesheet" href="/fonts/fonts.css?v=${ASSET_VERSION}">
<link rel="stylesheet" href="/site.css?v=${ASSET_VERSION}">
${jsonLd.map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`).join("\n")}
<script defer src="/rf.js?v=${ASSET_VERSION}"></script>
<script defer src="/store.js?v=${ASSET_VERSION}"></script>
<script defer src="/_vercel/insights/script.js"></script>
</head>`;
}

function searchForm(id) {
  return `<form class="search-form" action="/books" method="get" role="search">
        <label class="sr-only" for="${id}">Search books by title, topic or keyword</label>
        <input id="${id}" type="search" name="q" placeholder="Search by title or topic" autocomplete="off" enterkeyhint="search">
        <button class="btn btn-small" type="submit">Search</button>
      </form>`;
}

const THEME_TOGGLE = `<button type="button" class="theme-toggle" aria-label="Switch between light and dark" data-theme-toggle>${ICONS.theme}</button>`;

function siteHeader(active = "") {
  const link = (item) => `<a href="${esc(item.href)}"${item.key === active ? ' aria-current="page"' : ""}>${esc(item.label)}</a>`;
  return `<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="/" aria-label="Restless.faith home">Restless<span>.faith</span></a>
    <nav class="main-nav" aria-label="Main">
      ${NAV.slice(1).map(link).join("\n      ")}
    </nav>
    <div class="header-tools">
      <a class="tool-link" href="/ask"${active === "ask" ? ' aria-current="page"' : ""}>Ask a Question</a>
      <details class="popover header-search" data-popover>
        <summary>Search</summary>
        <div class="popover-panel">
          ${searchForm("search-desktop")}
        </div>
      </details>
      ${THEME_TOGGLE}
      <a class="btn btn-small shop-btn" href="/books">Shop Books</a>
      <details class="popover mobile-menu" data-popover>
        <summary>Menu</summary>
        <div class="popover-panel">
          ${searchForm("search-mobile")}
          <nav aria-label="Menu">
            ${NAV.map(link).join("\n            ")}
            <a href="/ask"${active === "ask" ? ' aria-current="page"' : ""}>Ask a Question</a>
          </nav>
          <p class="menu-theme">${THEME_TOGGLE}<span>Light or dark</span></p>
        </div>
      </details>
    </div>
  </div>
</header>`;
}

function newsletterBox(where, { heading = "A little more faith in your inbox.", tag = "h2" } = {}) {
  return `<section class="newsletter" data-rf-newsletter-box hidden aria-labelledby="nl-${where}">
  <div class="newsletter-inner">
    <${tag} id="nl-${where}">${esc(heading)}</${tag}>
    <p>Thoughtful answers, reflections, and new books from Restless Faith Media.</p>
    <form data-rf-newsletter="${where}" novalidate>
      <label class="sr-only" for="email-${where}">Email address</label>
      <div class="nl-row">
        <input id="email-${where}" type="email" name="email" autocomplete="email" inputmode="email" placeholder="you@example.com" required>
        <button class="btn" type="submit">Sign up</button>
      </div>
      <label class="consent"><input type="checkbox" name="consent" required> Yes, email me from Restless.faith. I can unsubscribe at any time.</label>
      <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="fine">We'll email you a confirmation link first. Every email has an unsubscribe link. See our <a href="/privacy">privacy note</a>.</p>
      <p class="status" data-rf-status role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`;
}

function siteFooter() {
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-cols">
      <div class="footer-brand">
        <a class="brand" href="/" aria-label="Restless.faith home">Restless<span>.faith</span></a>
        <p>Catholic books, journals and planners from Restless Faith Media, an independent Catholic publisher.</p>
      </div>
      <nav aria-label="Shop">
        <h2>Shop</h2>
        <a href="/books">All books</a>
        ${COLLECTIONS.map((c) => `<a href="/books?category=${c.slug}">${esc(c.name)}</a>`).join("\n        ")}
        <a href="/books?format=audiobook">Audiobooks</a>
      </nav>
      <nav aria-label="Explore">
        <h2>Explore</h2>
        <a href="/questions">Catholic questions</a>
        <a href="/ask">Ask a question</a>
        <a href="/#about">About</a>
        <a href="/contribute/">Contribute</a>
        <a href="/privacy">Privacy</a>
      </nav>
      <nav aria-label="Connect">
        <h2>Connect</h2>
        <a href="${YOUTUBE_URL}" target="_blank" rel="noopener">YouTube</a>
        <a href="${FACEBOOK_URL}" target="_blank" rel="noopener">Facebook</a>
        <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
      </nav>
    </div>
    <div class="footer-fine">
      <p>As an Amazon Associate, Restless Faith Media earns from qualifying purchases. Audiobooks are sold directly by Restless Faith Media as downloads.</p>
      <p>Restless.faith is a companion for questions, not a replacement for a priest, teacher or counselor. Always check the sources.</p>
      <p>© ${UPDATED.slice(0, 4)} Restless Faith Media LLC</p>
    </div>
  </div>
</footer>`;
}

function page({ headHtml, main, bodyClass = "", pageKey = "", noCount = false, active = "", wide = false, after = "" }) {
  return `${headHtml}
<body class="${bodyClass}"${pageKey ? ` data-rf-page="${esc(pageKey)}"` : ""}${noCount ? " data-rf-nocount" : ""}>
<a class="skip" href="#main">Skip to content</a>
${siteHeader(active)}
<main id="main"${wide ? "" : ' class="wrap narrow"'}>
${main}
</main>
${siteFooter()}
${after}</body>
</html>
`;
}

const ORG = {
  "@type": "Organization",
  "@id": `${SITE}/#org`,
  name: "Restless Faith Media",
  url: SITE,
  logo: `${SITE}/brand/icon-512.png`,
  sameAs: [YOUTUBE_URL],
};

function breadcrumbs(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: `${SITE}${item.path}` })),
  };
}

function crumbsHtml(items) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items
    .map((item, i) => (i === items.length - 1 ? `<li aria-current="page">${esc(item.name)}</li>` : `<li><a href="${item.path}">${esc(item.name)}</a></li>`))
    .join("")}</ol></nav>`;
}

// --- books ------------------------------------------------------------------

// A cover image at its real proportions: never cropped, never stretched.
// `width` is the largest size it is shown at, in CSS pixels.
function coverImg(src, { alt = "", width = 240, eager = false, cls = "cover" } = {}) {
  const size = imageSize(src);
  const height = Math.round((width * size.height) / size.width);
  return `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" width="${width}" height="${height}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

function kicker(p) {
  return p.series ? `${p.collection.singular} · Book ${p.series}` : p.collection.singular;
}

function amazonLink(p, from, { cls = "btn btn-buy", label = "Buy on Amazon", attrs = "" } = {}) {
  return `<a class="${cls}" href="${esc(p.amazonUrl)}" target="_blank" rel="sponsored nofollow noopener" aria-label="Buy on Amazon: ${esc(p.title)}" data-rf-book="${esc(p.id)}" data-rf-from="${esc(from)}"${attrs}>${label}</a>`;
}

function audiobookLink(p, from, { cls = "btn btn-outline", label = "Buy Audiobook" } = {}) {
  if (!p.audio.onSale) return `<span class="coming-soon">Audiobook coming soon</span>`;
  const text = p.audio.price ? `${label} · ${esc(p.audio.price)}` : label;
  return `<a class="${cls}" href="${esc(p.audio.buyUrl)}" target="_blank" rel="noopener" aria-label="Buy the audiobook: ${esc(p.title)}" data-rf-audiobook="${esc(p.id)}" data-rf-from="${esc(from)}">${text}</a>`;
}

function sampleAudio(p) {
  return `<audio class="sample-audio" controls preload="none" src="${esc(p.audio.sample)}" aria-label="Audiobook sample: ${esc(p.title)}" data-rf-sample="${esc(p.id)}"></audio>`;
}

function searchText(p) {
  const topics = TOPICS.filter((t) => t.books.includes(p.id)).map((t) => t.label);
  return [p.title, p.subtitle, p.author, p.collection.name, p.collection.singular, p.line, ...intentsFor(p.id).map((i) => i.short), ...topics, p.audio ? "audiobook audio listen" : ""]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

// One title: cover, what it is, why you'd want it, which formats, and a
// one-tap button to the retailer.
function productCard(p, { from, heading = "h3", width = 240, anchor = false } = {}) {
  return `<article class="product"${anchor ? ` id="book-${esc(p.id)}"` : ""} data-product="${esc(p.id)}" data-category="${p.collection.slug}" data-formats="book${p.audio ? " audiobook" : ""}" data-intents="${intentsFor(p.id).map((i) => i.slug).join(" ")}" data-search="${esc(searchText(p))}">
  <a class="product-cover" href="${p.url}" tabindex="-1" aria-hidden="true">${coverImg(p.cover, { width })}</a>
  <p class="kicker">${esc(kicker(p))}</p>
  <${heading} class="product-title"><a href="${p.url}">${esc(p.title)}</a></${heading}>
  ${p.subtitle ? `<p class="product-subtitle">${esc(p.subtitle)}</p>` : ""}
  <p class="product-line">${esc(p.line)}</p>
  <p class="product-formats"><span class="sr-only">Available as: </span>Book${p.audio ? ` <span aria-hidden="true">·</span> <a href="${p.url}#audiobook">Audiobook</a>` : ""}</p>
  ${amazonLink(p, from)}
</article>`;
}

// The audiobook edition of a title, for the bookstore's audiobook view.
function audiobookCard(p, { from, width = 240 }) {
  return `<article class="product product-audio" id="audiobook-${esc(p.id)}" data-product="${esc(p.id)}" data-category="${p.collection.slug}" data-formats="audiobook" data-intents="${intentsFor(p.id).map((i) => i.slug).join(" ")}" data-search="${esc(searchText(p))}">
  <a class="product-cover" href="${p.url}#audiobook" tabindex="-1" aria-hidden="true">${coverImg(p.audio.cover, { width })}</a>
  <p class="kicker">Audiobook · ${esc(p.audio.length)}</p>
  <h3 class="product-title"><a href="${p.url}#audiobook">${esc(p.title)}</a></h3>
  ${p.subtitle ? `<p class="product-subtitle">${esc(p.subtitle)}</p>` : ""}
  <p class="sample-label">Listen to a Sample</p>
  ${sampleAudio(p)}
  ${audiobookLink(p, from, { cls: "btn btn-buy" })}
</article>`;
}

// A small recommendation: cover, title and a buy link. Used under answers and
// in the faith-journey picker.
function miniBook(p, { from, heading = "h3", note = "" } = {}) {
  return `<article class="mini-book" data-product="${esc(p.id)}">
  <a class="mini-cover" href="${p.url}" tabindex="-1" aria-hidden="true">${coverImg(p.cover, { width: 96 })}</a>
  <div>
    <p class="kicker">${esc(note || kicker(p))}</p>
    <${heading} class="product-title"><a href="${p.url}">${esc(p.title)}</a></${heading}>
    ${p.subtitle ? `<p class="product-subtitle">${esc(p.subtitle)}</p>` : ""}
    ${amazonLink(p, from, { cls: "text-link" , label: `Buy on Amazon ${ICONS.arrow}` })}
  </div>
</article>`;
}

// A recommended title from another publisher (question pages only).
function recommendedBook(book, from) {
  return `<article class="mini-book">
  <span class="mini-cover">${coverImg(book.cover, { width: 96 })}</span>
  <div>
    <p class="kicker">Recommended · not ours</p>
    <h3 class="product-title">${esc(book.title)}</h3>
    ${book.subtitle ? `<p class="product-subtitle">${esc(book.subtitle)}</p>` : ""}
    <a class="text-link" href="${esc(bookUrl(book))}" target="_blank" rel="sponsored nofollow noopener" data-rf-book="${esc(book.id)}" data-rf-from="${esc(from)}">View on Amazon ${ICONS.arrow}</a>
  </div>
</article>`;
}

function bookDescription(text) {
  return text.split("\n\n").map((block) =>
    block.startsWith("• ")
      ? `<ul>${block.split("\n").map((line) => `<li>${esc(line.slice(2))}</li>`).join("")}</ul>`
      : `<p>${esc(block)}</p>`
  ).join("\n");
}

function bookJsonLd(book) {
  const own = OWN_IDS.has(book.id);
  return {
    "@type": "Book",
    name: book.subtitle ? `${book.title}: ${book.subtitle}` : book.title,
    image: `${SITE}${book.cover}`,
    url: own ? `${SITE}/books/${book.id}` : book.url,
    sameAs: book.url,
    description: book.description || book.tagline.en,
    ...(own
      ? { author: { "@type": book.authorType || (book.author === "Restless Faith Media" ? "Organization" : "Person"), name: book.author || "M. B. Reston" }, publisher: { "@id": `${SITE}/#org` } }
      : book.author
        ? { author: { "@type": "Person", name: book.author.split("·")[0].trim() } }
        : {}),
    inLanguage: "en",
  };
}

// --- pages ------------------------------------------------------------------

export function renderTopic(topic) {
  const dateModified = topic.dateModified ?? UPDATED;
  const path = topicUrl(topic);
  const { bible, ccc } = topicSources(topic);
  const related = topic.related.map((slug) => {
    const t = TOPIC_BY_SLUG[slug];
    if (!t) throw new Error(`${topic.slug}: unknown related topic ${slug}`);
    return t;
  });
  const books = topic.books.map((id) => {
    const b = BOOK_BY_ID[id];
    if (!b) throw new Error(`${topic.slug}: unknown book ${id}`);
    return PRODUCT_BY_ID[id] ? miniBook(PRODUCT_BY_ID[id], { from: topic.short }) : recommendedBook(b, topic.short);
  });
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Questions", path: "/questions" },
    { name: topic.label, path },
  ];
  const plainAnswer = topic.answer.replace(/\s*\[\[[^\]]+\]\]/g, "");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: topic.question,
      description: topic.description,
      abstract: plainAnswer,
      image: `${SITE}/social-card.png`,
      datePublished: UPDATED,
      dateModified,
      inLanguage: "en",
      mainEntityOfPage: `${SITE}${path}`,
      author: ORG,
      publisher: ORG,
      about: { "@type": "Thing", name: topic.label },
      citation: ccc.map((c) => c.long).concat(bible.map((b) => b.long)).slice(0, 40),
    },
    breadcrumbs(crumbs),
  ];

  const main = `${crumbsHtml(crumbs)}
<article class="topic">
  <header class="topic-head">
    <p class="eyebrow">A Catholic answer</p>
    <h1>${esc(topic.question)}</h1>
    <p class="meta">Grounded in Scripture and the Catechism · ${bible.length + ccc.length} sources · Updated ${new Date(dateModified).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</p>
  </header>

  <section class="card answer" aria-labelledby="short-answer">
    <h2 id="short-answer">The short answer</h2>
    <p>${inline(topic.answer)}</p>
    <p class="answer-cta"><a href="${esc(askHref("", topic.short))}" data-rf-ask="${esc(topic.short)}">Have a follow-up? Ask Restless ${ICONS.arrow}</a></p>
  </section>

  <div class="prose">
    ${topic.body.map(blockHtml).join("\n    ")}
  </div>

  <section class="card ask" aria-labelledby="ask-title">
    <h2 id="ask-title">Still have a question?</h2>
    <p>Ask Restless anything about this. You'll get a clear answer with the Scripture and Catechism sources to check it.</p>
    <ul class="ask-list">
      ${topic.followUps
        .map((q) => `<li><a href="${esc(askHref(q, topic.short))}" data-rf-ask="${esc(topic.short)}">${esc(q)} ${ICONS.arrow}</a></li>`)
        .join("\n      ")}
    </ul>
    <a class="btn" href="${esc(askHref("", topic.short))}" data-rf-ask="${esc(topic.short)}">Ask your own question</a>
  </section>

  <section aria-labelledby="related-title">
    <h2 id="related-title" class="section-title">Related questions</h2>
    <ul class="related">
      ${related
        .map(
          (t) => `<li><a class="card related-card" href="${topicUrl(t)}" data-rf-related="${esc(t.short)}"><span class="q">${esc(t.question)}</span><span class="d">${esc(t.description)}</span></a></li>`
        )
        .join("\n      ")}
    </ul>
    <p class="more"><a href="/questions">See all questions ${ICONS.arrow}</a></p>
  </section>

  <section class="sources" aria-labelledby="sources-title">
    <h2 id="sources-title" class="section-title">Sources</h2>
    <p class="fine">Scripture links open the New American Bible at the U.S. bishops' site. Catechism links open the paragraph in the USCCB's online Catechism.</p>
    <div class="source-cols">
      ${bible.length ? `<div><h3>Scripture</h3><ul>${bible.map((b) => `<li><a href="${esc(b.href)}" target="_blank" rel="noopener">${esc(b.long)}</a></li>`).join("")}</ul></div>` : ""}
      ${ccc.length ? `<div><h3>Catechism of the Catholic Church</h3><ul class="ccc">${ccc.map((c) => `<li><a href="${esc(c.href)}" target="_blank" rel="noopener nofollow">§${c.sort}</a></li>`).join("")}</ul></div>` : ""}
    </div>
  </section>

  <section class="go-deeper" aria-labelledby="books-title">
    <h2 id="books-title" class="section-title">Go deeper</h2>
    <p class="fine">Short books from Restless Faith Media on this question.</p>
    <div class="mini-books">
    ${books.join("\n    ")}
    </div>
    <p class="more"><a class="text-link" href="/books">All books &amp; journals ${ICONS.arrow}</a></p>
  </section>

  ${newsletterBox(`topic-${topic.short}`)}
</article>`;

  return page({
    headHtml: head({ title: `${topic.seoTitle}`, description: topic.description, path, type: "article", jsonLd }),
    main,
    bodyClass: "page-topic",
    pageKey: topic.short,
    active: "questions",
  });
}

export function renderHub() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Questions", path: "/questions" },
  ];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Catholic questions, answered",
      url: `${SITE}/questions`,
      publisher: ORG,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: TOPICS.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${topicUrl(t)}`, name: t.question })),
      },
    },
    breadcrumbs(crumbs),
  ];
  const main = `${crumbsHtml(crumbs)}
<header class="topic-head">
  <p class="eyebrow">Questions</p>
  <h1>Catholic questions, answered</h1>
  <p class="lede">Honest questions about the Catholic faith, with clear answers from Scripture and the Catechism, and the sources so you can check them yourself.</p>
</header>
<ul class="related hub">
  ${TOPICS.map(
    (t) => `<li><a class="card related-card" href="${topicUrl(t)}"><span class="q">${esc(t.question)}</span><span class="d">${esc(t.description)}</span></a></li>`
  ).join("\n  ")}
</ul>
<section class="card ask">
  <h2>Don't see your question?</h2>
  <p>Ask Restless. It answers in plain language and shows you where the answer comes from.</p>
  <a class="btn" href="/ask?from=questions" data-rf-ask="hub">Ask a question</a>
</section>
${newsletterBox("questions")}`;
  return page({
    headHtml: head({
      title: "Catholic Questions, Answered | Restless.faith",
      description: "Why Catholics pray to saints, believe in the Eucharist, confess to a priest and more. Clear answers with Scripture and Catechism sources.",
      path: "/questions",
      jsonLd,
    }),
    main,
    bodyClass: "page-hub",
    pageKey: "questions",
    active: "questions",
  });
}

// --- home -------------------------------------------------------------------

function heroCovers() {
  const [front, left, right] = HERO;
  const item = (p, place, width, eager) =>
    `<a class="hero-book hero-book-${place}" href="${p.url}" aria-label="${esc(p.title)}${p.subtitle ? `: ${esc(p.subtitle)}` : ""}">${coverImg(p.cover, { width, eager })}</a>`;
  return `<div class="hero-covers">
      ${item(left, "left", 220, true)}
      ${item(right, "right", 220, true)}
      ${item(front, "front", 270, true)}
    </div>`;
}

function collectionTile(c) {
  const covers = c.books.slice(0, 3).map((b) => PRODUCT_BY_ID[b.id]);
  return `<a class="collection" href="/books?category=${c.slug}" data-rf-category="${c.slug}">
      <span class="collection-covers collection-covers-${covers.length}">${covers.map((p) => coverImg(p.cover, { width: 130 })).join("")}</span>
      <span class="collection-name">${esc(c.name)}</span>
      <span class="collection-blurb">${esc(c.blurb)}</span>
      <span class="collection-count">${c.books.length} ${c.books.length === 1 ? "title" : "titles"}</span>
    </a>`;
}

function audiobookTile() {
  const covers = AUDIO_PRODUCTS.slice(0, 3);
  return `<a class="collection" href="/books?format=audiobook" data-rf-category="audiobooks">
      <span class="collection-covers collection-covers-3 collection-covers-square">${covers.map((p) => coverImg(p.audio.cover, { width: 120 })).join("")}</span>
      <span class="collection-name">Audiobooks</span>
      <span class="collection-blurb">The pocket guides, read aloud. Sample any of them first.</span>
      <span class="collection-count">${AUDIO_PRODUCTS.length} titles</span>
    </a>`;
}

function homeQuestion(item) {
  const p = item.book ? PRODUCT_BY_ID[item.book.id] : null;
  return `<details class="faq" name="faith-question" data-rf-question="${esc(item.short)}">
      <summary><h3>${esc(item.question)}</h3></summary>
      <div class="faq-body">
        <p class="faq-answer">${esc(item.answer)}</p>
        <p class="kicker">Where this comes from</p>
        <ul class="source-chips">
          ${item.sources.map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="${s.kind === "ccc" ? "noopener nofollow" : "noopener"}">${esc(s.label)}</a></li>`).join("")}
        </ul>
        <p class="more"><a class="text-link" href="${item.url}" data-rf-related="${esc(item.short)}">Read the full answer ${ICONS.arrow}</a></p>
        ${p ? `<div class="faq-book">${miniBook(p, { from: "home-question", heading: "h4", note: "To go deeper" })}</div>` : ""}
      </div>
    </details>`;
}

export function renderHome() {
  const s = SPOTLIGHT;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": `${SITE}/#website`,
          name: "Restless.faith",
          url: `${SITE}/`,
          description: "Catholic books, journals and planners from Restless Faith Media, and clear answers to honest questions about the Catholic faith, grounded in Church teaching.",
          inLanguage: ["en", "es"],
          publisher: { "@id": `${SITE}/#org` },
        },
        ORG,
      ],
    },
  ];
  const main = `<script>(function(){var l=location,p=new URLSearchParams(l.search);if(p.has("q")||p.has("from")||p.has("lang")||p.has("reel")||l.hash==="#ask")l.replace("/ask"+l.search)})()</script>
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">Restless Faith Media</p>
      <h1>Make room for what matters most.</h1>
      <p class="hero-lede">Beautifully crafted Catholic books, journals and planners to deepen your prayer life, strengthen your faith and bring Christ into your everyday moments.</p>
      <p class="hero-actions">
        <a class="btn" href="/books">Shop the Collection</a>
        <a class="btn btn-outline" href="/questions">Explore Catholic Questions</a>
      </p>
    </div>
    ${heroCovers()}
  </div>
</section>

<section class="section" aria-labelledby="collections-title">
  <div class="wrap">
    <header class="section-head">
      <p class="eyebrow">Shop by collection</p>
      <h2 id="collections-title">Something for every part of the day.</h2>
    </header>
    <div class="collections">
      ${COLLECTIONS.slice(0, 3).map(collectionTile).join("\n      ")}
      ${audiobookTile()}
      ${COLLECTIONS.slice(3).map(collectionTile).join("\n      ")}
    </div>
  </div>
</section>

<section class="section section-tint" aria-labelledby="featured-title">
  <div class="wrap">
    <header class="section-head">
      <p class="eyebrow">From our shelves</p>
      <h2 id="featured-title">Featured Books</h2>
    </header>
    <div class="product-grid">
      ${FEATURED.map((p) => productCard(p, { from: "home-featured" })).join("\n      ")}
    </div>
    <p class="section-more"><a class="btn btn-outline" href="/books">See every book</a></p>
  </div>
</section>

<section class="section" aria-labelledby="journey-title">
  <div class="wrap journey">
    <header class="section-head">
      <p class="eyebrow">Find the right book for you</p>
      <h2 id="journey-title">Where are you in your faith journey?</h2>
      <p class="section-lede">Choose the one that sounds most like you.</p>
    </header>
    <div class="intents">
      ${INTENTS.map(
        (intent, i) => `<details class="intent" name="faith-journey" data-rf-category="${intent.slug}"${i === 0 ? " open" : ""}>
        <summary>${esc(intent.label)}</summary>
        <div class="intent-books">
          ${intent.products.slice(0, 4).map((p) => miniBook(p, { from: "home-journey" })).join("\n          ")}
        </div>
        ${intent.products.length > 4 ? `<p class="more"><a class="text-link" href="/books?intent=${intent.slug}">See all ${intent.products.length} ${ICONS.arrow}</a></p>` : ""}
      </details>`
      ).join("\n      ")}
    </div>
  </div>
</section>

<section class="spotlight" aria-labelledby="spotlight-title">
  <div class="wrap spotlight-grid">
    <a class="spotlight-cover" href="${s.product.url}" aria-label="${esc(s.product.title)}: ${esc(s.product.subtitle)}">${coverImg(s.product.cover, { width: 360 })}</a>
    <div class="spotlight-copy">
      <p class="eyebrow">${esc(s.eyebrow)}</p>
      <p class="spotlight-name">${esc(s.product.title)} <span>${esc(s.product.subtitle)}</span></p>
      <h2 id="spotlight-title">${esc(s.headline)}</h2>
      <p>${esc(s.body)}</p>
      <ul class="rule-list">
        ${s.points.map((point) => `<li>${esc(point)}</li>`).join("\n        ")}
      </ul>
      ${
        s.product.interiors.length
          ? `<div class="spotlight-pages">${s.product.interiors.map((img) => `<img src="${esc(img.src)}" alt="${esc(img.label)}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async">`).join("")}</div>`
          : ""
      }
      <p class="hero-actions">
        ${amazonLink(s.product, "home-spotlight", { cls: "btn btn-gold" })}
        <a class="btn btn-ghost" href="${s.product.url}">See the details</a>
      </p>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="questions-title">
  <div class="wrap questions-grid">
    <header class="section-head">
      <p class="eyebrow">Catholic questions</p>
      <h2 id="questions-title">Faith begins with honest questions.</h2>
      <p class="section-lede">Clear answers to the questions people ask most, each with its sources in Scripture and the Catechism so you can check it yourself. Always free.</p>
      <p class="hero-actions">
        <a class="btn btn-outline" href="/questions">All ${TOPICS.length} questions</a>
        <a class="btn btn-ghost" href="/ask" data-rf-ask="home">Ask your own question</a>
      </p>
    </header>
    <div class="faqs">
      ${HOME_QUESTIONS.map(homeQuestion).join("\n      ")}
    </div>
  </div>
</section>

<section class="section section-tint about" id="about" aria-labelledby="about-title">
  <div class="wrap about-inner">
    <p class="eyebrow">About Restless Faith</p>
    <h2 id="about-title">An independent Catholic publisher, for ordinary Catholic life.</h2>
    <p>Restless Faith Media takes its name from St. Augustine: “Our hearts are restless until they rest in You.” We make books, journals and planners for people who want to pray a little more faithfully, understand what the Church teaches, and bring the faith home to the people they love.</p>
    <p>Everything we publish is written in plain language and stays close to Scripture and the Catechism. Our answers to Catholic questions are free for anyone who needs them, and every one shows its sources.</p>
    <p class="about-links"><a class="text-link" href="/books">Browse the books ${ICONS.arrow}</a> <a class="text-link" href="mailto:${CONTACT_EMAIL}">Write to us ${ICONS.arrow}</a></p>
  </div>
</section>

${newsletterBox("home")}`;
  return page({
    headHtml: head({
      title: "Restless.faith — Catholic books, journals and answers for modern questions",
      description: "Catholic books, prayer journals and planners from Restless Faith Media, plus clear answers to honest questions about the Catholic faith, with Scripture and Catechism sources.",
      path: "/",
      jsonLd,
      preloadImage: HERO[0].cover,
    }),
    main,
    bodyClass: "page-home",
    pageKey: "home",
    wide: true,
  });
}

// --- bookstore ----------------------------------------------------------------

export function renderBooks() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Books", path: "/books" }];
  const chip = (attr, value, label, pressed = false) => `<button type="button" class="chip" data-filter-${attr}="${value}" aria-pressed="${pressed}">${esc(label)}</button>`;
  const main = `<div class="wrap">
${crumbsHtml(crumbs)}
<header class="store-head">
  <p class="eyebrow">Restless Faith Media</p>
  <h1>The Bookstore</h1>
  <p class="lede">Catholic books, journals, planners, and puzzles to help you ask honest questions, build a habit of prayer, and bring faith home.</p>
</header>

<form class="store-controls" data-store-controls hidden role="search" aria-label="Find a book">
  <div class="store-search">
    <label class="sr-only" for="store-q">Search by title, topic or keyword</label>
    <input id="store-q" type="search" name="q" placeholder="Search by title, topic or keyword" autocomplete="off" enterkeyhint="search">
  </div>
  <fieldset class="chips">
    <legend>Category</legend>
    ${chip("category", "all", "All Books", true)}
    ${COLLECTIONS.map((c) => chip("category", c.slug, c.name)).join("\n    ")}
  </fieldset>
  <fieldset class="chips">
    <legend>Format</legend>
    ${chip("format", "all", "All formats", true)}
    ${chip("format", "book", "Books")}
    ${chip("format", "audiobook", "Audiobooks")}
  </fieldset>
  <p class="store-intent" data-store-intent hidden>For: <strong data-store-intent-label></strong></p>
  <div class="store-status">
    <p data-store-count role="status" aria-live="polite"></p>
    <button type="button" class="text-link" data-store-clear hidden>Clear filters</button>
  </div>
</form>

<section aria-labelledby="books-title" data-store-section="book">
  <h2 id="books-title" class="sr-only">Books</h2>
  <div class="product-grid" data-store-grid>
    ${PRODUCTS.map((p) => productCard(p, { from: "books", anchor: true })).join("\n    ")}
  </div>
</section>

<section class="store-audio" aria-labelledby="audiobooks-title" data-store-section="audiobook">
  <header class="section-head">
    <h2 id="audiobooks-title">Audiobooks</h2>
    <p class="section-lede">The pocket guides, read aloud. Listen to a sample, then download the full audiobook to keep.</p>
  </header>
  <div class="product-grid" data-store-grid>
    ${AUDIO_PRODUCTS.map((p) => audiobookCard(p, { from: "books" })).join("\n    ")}
  </div>
</section>

<div class="store-empty" data-store-empty hidden>
  <h2>Nothing matches that yet</h2>
  <p>Try a different word, or clear the filters to see every book.</p>
  <button type="button" class="btn btn-outline" data-store-clear>Clear filters</button>
</div>

<p class="fine store-disclosure">${esc(BOOKS_TEXT.en.disclosure)} Books are in English. Prices and available editions are listed on Amazon. Audiobooks are sold directly by Restless Faith Media as downloads.</p>
<script type="application/json" data-store-intents>${JSON.stringify(Object.fromEntries(INTENTS.map((i) => [i.slug, i.short]))).replace(/</g, "\\u003c")}</script>
</div>
${newsletterBox("books")}`;
  return page({
    headHtml: head({
      title: "Catholic Books, Journals & Planners | Restless.faith",
      description: "Explore Catholic journals, pocket guides, planners, cookbooks, audiobooks and Bible puzzles from Restless Faith Media. Find your next book and look inside Built on Rock.",
      path: "/books",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Books from Restless Faith Media",
          url: `${SITE}/books`,
          publisher: ORG,
          mainEntity: { "@type": "ItemList", itemListElement: OWN_BOOKS.map((book, i) => ({ "@type": "ListItem", position: i + 1, item: bookJsonLd(book) })) },
        },
        breadcrumbs(crumbs),
      ],
    }),
    main,
    bodyClass: "page-books",
    pageKey: "books",
    active: "books",
    wide: true,
  });
}

// --- product page -------------------------------------------------------------

export function renderBook(book) {
  const p = PRODUCT_BY_ID[book.id];
  const crumbs = [{ name: "Home", path: "/" }, { name: "Books", path: "/books" }, { name: p.title, path: p.url }];
  const topics = TOPICS.filter((t) => t.books.includes(p.id));
  const intents = intentsFor(p.id);
  const related = relatedTo(p, 4);

  // Gallery: the cover, then any real interior pages, then the audiobook cover.
  const coverSize = imageSize(p.cover);
  const slides = [
    { src: p.cover, ...coverSize, label: `Cover of ${p.title}`, kind: "cover" },
    ...p.interiors.map((img) => ({ ...img, kind: "interior" })),
    ...(p.audio ? [{ src: p.audio.cover, ...imageSize(p.audio.cover), label: `Audiobook cover of ${p.title}`, kind: "audio" }] : []),
  ];
  const slideHtml = (slide, i) => {
    const shown = slide.kind === "cover" ? 340 : 300;
    const height = Math.round((shown * slide.height) / slide.width);
    return `<button type="button" class="gallery-slide gallery-slide-${slide.kind}" data-gallery-slide="${i}" data-kind="${slide.kind}" aria-label="Zoom in: ${esc(slide.label)}">
        <img${slide.kind === "cover" ? ' class="cover"' : ""} src="${esc(slide.src)}" alt="${esc(slide.label)}" width="${shown}" height="${height}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">
      </button>`;
  };
  const gallery = `<div class="gallery" data-gallery>
    <div class="gallery-track" data-gallery-track${slides.length > 1 ? ' tabindex="0" role="group" aria-label="Product images"' : ""}>
      ${slides.map(slideHtml).join("\n      ")}
    </div>
    ${
      slides.length > 1
        ? `<div class="gallery-thumbs" role="group" aria-label="Choose an image">
      ${slides.map((slide, i) => `<button type="button" data-gallery-thumb="${i}" aria-label="Show ${esc(slide.label)}"${i === 0 ? ' aria-current="true"' : ""}><img src="${esc(slide.src)}" alt="" width="56" height="${Math.round((56 * slide.height) / slide.width)}" loading="lazy" decoding="async"></button>`).join("\n      ")}
    </div>`
        : ""
    }
    <p class="fine gallery-hint">Select the image to zoom in.</p>
  </div>`;

  const specs = [
    ["Title", p.subtitle ? `${p.title}: ${p.subtitle}` : p.title],
    ["Author", p.author],
    ["Publisher", "Restless Faith Media"],
    ...(p.series ? [["Series", `Restless Faith Pocket Guides, Book ${p.series}`]] : []),
    ["Category", p.collection.name],
    ["Language", "English"],
    ["Formats", p.audio ? "Book (Amazon) and audiobook download" : "Book (Amazon)"],
    ...(p.audio ? [["Audiobook", `Unabridged · ${p.audio.length} · Download to keep`]] : []),
  ];

  const main = `<div class="wrap">
${crumbsHtml(crumbs)}
<article class="pdp" data-product-page="${esc(p.id)}">
  <div class="pdp-top">
    ${gallery}
    <div class="pdp-info">
      <p class="eyebrow">${esc(kicker(p))}</p>
      <h1>${esc(p.title)}</h1>
      ${p.subtitle ? `<p class="pdp-subtitle">${esc(p.subtitle)}</p>` : ""}
      <p class="pdp-byline">By ${esc(p.author)}${p.author.startsWith("Restless Faith") ? "" : " · Restless Faith Media"}</p>
      <p class="pdp-line">${esc(p.line)}</p>

      <div class="formats" aria-label="Available formats">
        <div class="format">
          <div>
            <p class="format-name">Book</p>
            <p class="fine">See the current price and editions on Amazon.</p>
          </div>
          ${amazonLink(p, "book-detail", { attrs: " data-primary-buy" })}
        </div>
        ${
          p.audio
            ? `<div class="format" id="audiobook">
          <div>
            <p class="format-name">Audiobook</p>
            <p class="fine">Unabridged · ${esc(p.audio.length)} · Download to keep</p>
          </div>
          ${audiobookLink(p, "book-detail")}
        </div>
        <div class="sample">
          <p class="sample-label">Listen to a Sample</p>
          ${sampleAudio(p)}
        </div>`
            : ""
        }
      </div>
      ${p.interiors.length ? `<p class="pdp-look"><a class="text-link" href="#preview">Look Inside ${ICONS.arrow}</a></p>` : ""}
      <p class="fine">This book is in English. ${esc(BOOKS_TEXT.en.disclosure)}</p>
    </div>
  </div>

  <div class="pdp-sections">
    <section aria-labelledby="who-title">
      <h2 id="who-title">Who This Book Is For</h2>
      ${p.line !== book.tagline.en ? `<p>${esc(book.tagline.en)}</p>` : ""}
      <ul class="rule-list">
        ${intents.map((intent) => `<li><a href="/books?intent=${intent.slug}">${esc(intent.short)}</a></li>`).join("\n        ")}
      </ul>
      ${topics.length ? `<p class="fine">It goes deeper on: ${topics.map((t) => `<a href="${topicUrl(t)}">${esc(t.label)}</a>`).join(" · ")}</p>` : ""}
    </section>

    ${
      p.description
        ? `<section aria-labelledby="inside-title">
      <h2 id="inside-title">What's Inside</h2>
      <div class="book-description">${bookDescription(p.description)}</div>
    </section>`
        : ""
    }

    ${
      p.interiors.length
        ? `<section id="preview" aria-labelledby="preview-title">
      <h2 id="preview-title">Preview the Pages</h2>
      <p class="fine">Actual pages from the book. Select one to see it larger.</p>
      <div class="interiors">
        ${p.interiors.map((img, i) => `<figure><button type="button" data-gallery-open="${i + 1}" aria-label="Zoom in: ${esc(img.label)}"><img src="${esc(img.src)}" alt="${esc(img.label)} interior page" width="${img.width}" height="${img.height}" loading="lazy" decoding="async"></button><figcaption>${esc(img.label)}</figcaption></figure>`).join("\n        ")}
      </div>
    </section>`
        : ""
    }

    <section aria-labelledby="details-title">
      <h2 id="details-title">Product Details</h2>
      <dl class="specs">
        ${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("\n        ")}
      </dl>
    </section>
  </div>
</article>

<section class="section-related" aria-labelledby="related-books">
  <h2 id="related-books">You May Also Enjoy</h2>
  <div class="product-grid">
    ${related.map((o) => productCard(o, { from: "book-related" })).join("\n    ")}
  </div>
  <p class="section-more"><a class="btn btn-outline" href="/books">Browse all books</a></p>
</section>
</div>`;

  const after = `<div class="buy-bar" data-buy-bar hidden>
  <p><strong>${esc(p.title)}</strong></p>
  ${amazonLink(p, "book-sticky")}
</div>
<dialog class="lightbox" data-lightbox aria-label="Image viewer">
  <button type="button" class="lightbox-close" data-lightbox-close aria-label="Close">${ICONS.close}</button>
  <button type="button" class="lightbox-nav lightbox-prev" data-lightbox-prev aria-label="Previous image">${ICONS.prev}</button>
  <figure><img alt="" data-lightbox-img><figcaption data-lightbox-caption></figcaption></figure>
  <button type="button" class="lightbox-nav lightbox-next" data-lightbox-next aria-label="Next image">${ICONS.next}</button>
</dialog>
`;

  return page({
    headHtml: head({
      title: `${p.title} | Restless.faith`,
      description: book.tagline.en,
      path: p.url,
      type: "book",
      image: p.cover,
      imageAlt: `Cover of ${p.title}`,
      jsonLd: [{ "@context": "https://schema.org", ...bookJsonLd(book), publisher: ORG }, breadcrumbs(crumbs)],
      preloadImage: p.cover,
    }),
    main,
    bodyClass: "page-book-detail",
    pageKey: "books",
    active: "books",
    wide: true,
    after,
  });
}

export function renderPrivacy() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy", path: "/privacy" },
  ];
  const main = `${crumbsHtml(crumbs)}
<article class="topic">
  <header class="topic-head"><h1>Privacy</h1><p class="meta">Updated ${new Date(UPDATED).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</p></header>
  <div class="prose">
    <p>Restless.faith is run by Restless Faith Media LLC. No account is needed to use it. In plain terms:</p>
    <h2>Your questions</h2>
    <p>When you ask a question, it is sent to our AI provider, Anthropic, to write the answer. Restless.faith does not save your questions in a database. Your current conversation is kept in your browser tab so it survives a refresh, and it disappears when you close the tab.</p>
    <h2>Analytics</h2>
    <p>We use Vercel Web Analytics, which does not use cookies, to count visits and a few actions such as questions asked, links opened and books viewed. We never send the text of your questions to analytics. Your browser stores two small values, where your first visit came from (for example "youtube") and how many visits you've made, so we can see in aggregate whether people come back. They aren't linked to your name or email. We also keep simple running totals of our own, such as "12 visits from YouTube today" or "3 Amazon clicks on this book", which contain nothing about who you are.</p>
    <h2>Newsletter</h2>
    <p>If you sign up, your email address is stored by our email provider, Kit, and used only to send Restless.faith emails. You'll get a confirmation email first, and every email has an unsubscribe link.</p>
    <h2>Amazon links</h2>
    <p>Book links go to Amazon. As an Amazon Associate, Restless Faith Media earns from qualifying purchases. Amazon's own privacy policy applies on its site.</p>
    <h2>Questions</h2>
    <p>Email <a href="mailto:hello@restless.faith">hello@restless.faith</a>.</p>
  </div>
</article>`;
  return page({
    headHtml: head({ title: "Privacy | Restless.faith", description: "How Restless.faith handles your questions, analytics, the newsletter and Amazon links.", path: "/privacy" }),
    main,
    bodyClass: "page-privacy",
    pageKey: "privacy",
  });
}

// Unlisted dashboard of the anonymous counters (api/stats.js). Not in the sitemap, noindex.
export function renderStats() {
  const meta = {
    topics: Object.fromEntries(TOPICS.map((t) => [t.short, { label: t.label, url: topicUrl(t) }])),
    pages: { home: "Home", ask: "Ask a question", questions: "Questions list", books: "Books page", privacy: "Privacy" },
    books: Object.fromEntries(ALL_BOOKS.map((b) => [b.id, { title: b.title, own: OWN_IDS.has(b.id) }])),
  };
  const main = `<header class="topic-head stats-head">
  <p class="eyebrow">Unlisted</p>
  <h1>Restless stats</h1>
  <p class="meta" id="updated">Loading…</p>
</header>
<div class="stats-tabs" role="tablist" aria-label="Time range">
  <button type="button" data-r="1">Today</button><button type="button" data-r="7" class="on">7 days</button><button type="button" data-r="30">30 days</button><button type="button" data-r="all">All time</button>
</div>
<div class="stat-tiles">
  <div class="card stat-tile"><b id="t-visits">–</b><span>visits</span></div>
  <div class="card stat-tile"><b id="t-answers">–</b><span>questions answered</span></div>
  <div class="card stat-tile"><b id="t-amazon">–</b><span>Amazon clicks</span></div>
  <div class="card stat-tile"><b id="t-return">–</b><span>returning visits</span></div>
  <div class="card stat-tile"><b id="t-multi">–</b><span>asked 2+ questions</span></div>
  <div class="card stat-tile"><b id="t-signup">–</b><span>newsletter signups</span></div>
</div>
<section class="card stats-card">
  <h2>Visits per day <small>last 30 days</small></h2>
  <div class="bars" id="c-visits"></div>
  <div class="axis"><span id="ax0"></span><span>today</span></div>
  <h2 class="mt">Questions answered per day</h2>
  <div class="bars bars-answers" id="c-answers"></div>
  <div class="axis"><span id="ax1"></span><span>today</span></div>
</section>
<section class="card stats-card">
  <h2>Where visitors come from</h2>
  <div class="stats-table" id="sources"><p class="fine">Loading…</p></div>
  <p class="fine">Source is where a person's <b>first</b> visit came from, so a YouTube viewer who comes back later still counts as YouTube. "Answers / visit" shows who actually uses Restless.</p>
</section>
<section class="card stats-card">
  <h2>Pages</h2>
  <div class="stats-table" id="pages"><p class="fine">Loading…</p></div>
  <p class="fine"><b>Views</b>: page opened (once per visit). <b>Opened on home</b>: the question was tapped open on the home page to read its short answer. <b>Clicked to</b>: a "Keep exploring", "Read the full answer" or related link that led here. <b>Ask clicks</b>: someone tapped a question or "Ask" on this page to go ask Restless.</p>
</section>
<section class="card stats-card">
  <h2>Books</h2>
  <div class="stats-table" id="books"><p class="fine">Loading…</p></div>
  <p class="fine">Clicks are people leaving for Amazon or the audiobook checkout, not sales: Amazon reports actual sales in your Associates account, and the audiobook seller reports audiobook sales. <span id="shelf"></span></p>
  <h2 class="mt">Collections and the faith-journey picker</h2>
  <div class="stats-table" id="shelves"><p class="fine">Loading…</p></div>
  <p class="fine" id="searches"></p>
</section>
<section class="card stats-card">
  <h2>More</h2>
  <p id="fails" class="fine"></p>
  <label class="consent"><input type="checkbox" id="nocount"> Don't count my visits on this device (turn this on on your own phone and computer)</label>
  <p class="fine">Vercel Analytics has page views, countries and devices: <a href="https://vercel.com/dashboard" target="_blank" rel="noopener">Vercel → restless → Analytics</a>. Google search clicks: <a href="https://search.google.com/search-console" target="_blank" rel="noopener">Search Console</a>.</p>
  <p class="fine">Everything here is an anonymous tally: no names, IDs, cookies, IP addresses or question text. Days run on UTC (they roll over at 7pm Central). Reel Studio recordings and this page aren't counted.</p>
</section>
<script>
const META = ${JSON.stringify(meta).replace(/</g, "\u003c")};
const SOURCE_NAMES = { youtube: "YouTube", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", x: "X", reddit: "Reddit", google: "Google", bing: "Bing", search: "Other search", amazon: "Amazon", email: "Email", direct: "Direct / app", other: "Other" };
const $ = (id) => document.getElementById(id);
const fmt = (n) => Number(n || 0).toLocaleString();
const sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
const short = (d) => new Date(d + "T12:00:00Z").toLocaleDateString([], { month: "short", day: "numeric" });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let data = null, range = "7";

function bars(el, vals) {
  const max = Math.max(1, ...vals);
  el.innerHTML = vals.map((v, i) => \`<div style="height:\${Math.max(2, (v / max) * 100)}%"\${i === vals.length - 1 ? ' class="today"' : ""} title="\${v}"></div>\`).join("");
}
function table(el, head, rows, empty) {
  if (!rows.length) { el.innerHTML = \`<p class="fine">\${empty}</p>\`; return; }
  el.innerHTML = \`<table><thead><tr>\${head.map((h, i) => \`<th\${i ? "" : ' class="l"'}>\${h}</th>\`).join("")}</tr></thead><tbody>\${rows
    .map((r) => \`<tr>\${r.map((c, i) => (i ? \`<td\${c === 0 || c === "0" || c === "–" ? ' class="z"' : ""}>\${typeof c === "number" ? fmt(c) : c}</td>\` : \`<td class="l">\${c}</td>\`)).join("")}</tr>\`)
    .join("")}</tbody></table>\`;
}

function render() {
  const R = data.ranges[range] || {};
  const g = (e) => R[e] || {};
  $("t-visits").textContent = fmt(sum(g("visit")));
  $("t-answers").textContent = fmt(sum(g("answer")));
  $("t-amazon").textContent = fmt(sum(g("amazon")));
  $("t-return").textContent = fmt(sum(g("return")));
  $("t-multi").textContent = fmt(sum(g("multi")));
  $("t-signup").textContent = fmt(sum(g("signup")));

  const srcs = Object.keys(SOURCE_NAMES)
    .map((s) => {
      const v = g("visit")[s] || 0, a = g("answer")[s] || 0;
      return { s, row: [SOURCE_NAMES[s], v, g("return")[s] || 0, g("ask")[s] || 0, a, v ? (a / v).toFixed(1) : "–", g("multi")[s] || 0, g("amazon_src")[s] || 0, g("signup")[s] || 0], v, a };
    })
    .filter((x) => x.row.slice(1).some((c) => c && c !== "–"))
    .sort((x, y) => y.v - x.v || y.a - x.a);
  table($("sources"), ["Source", "Visits", "Returning", "Asked", "Answers", "Answers / visit", "2+ questions", "Amazon", "Signups"], srcs.map((x) => x.row), "Nothing counted yet for this range.");

  const pageKeys = ["home", "ask", ...Object.keys(META.topics), "questions", "books", "privacy"];
  const pages = pageKeys
    .map((k) => {
      const t = META.topics[k];
      const name = t ? \`<a href="\${t.url}">\${esc(t.label)}</a>\` : esc(META.pages[k] || k);
      return { views: g("page")[k] || 0, row: [name, g("page")[k] || 0, t ? g("home_open")[k] || 0 : "–", t ? g("related")[k] || 0 : "–", t ? g("topic_ask")[k] || 0 : k === "questions" ? g("topic_ask").hub || 0 : "–"] };
    })
    .filter((x) => x.row.slice(1).some((c) => c && c !== "–"))
    .sort((a, b) => b.views - a.views);
  table($("pages"), ["Page", "Views", "Opened on home", "Clicked to", "Ask clicks"], pages.map((x) => x.row), "No page views counted yet for this range.");

  const books = Object.entries(META.books)
    .map(([id, b]) => {
      const row = [esc(b.title) + (b.own ? "" : ' <small>(recommended)</small>'), g("product_view")[id] || 0, g("preview")[id] || 0, g("sample")[id] || 0, g("amazon")[id] || 0, g("audiobook")[id] || 0];
      return { n: row.slice(1).reduce((a, c) => a + c, 0), clicks: row[4] + row[5], row };
    })
    .filter((x) => x.n)
    .sort((a, b) => b.clicks - a.clicks || b.n - a.n);
  table($("books"), ["Book", "Page views", "Previews opened", "Samples played", "Amazon clicks", "Audiobook clicks"], books.map((x) => x.row), "Nothing counted for books yet in this range.");
  const shelfNames = ${JSON.stringify(Object.fromEntries([...COLLECTIONS.map((c) => [c.slug, c.name]), ["books", "Format: books"], ["audiobooks", "Audiobooks"], ...INTENTS.map((i) => [i.slug, "Journey: " + i.short])])).replace(/</g, "\u003c")};
  const shelves = Object.entries(g("category")).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([k, n]) => [esc(shelfNames[k] || k), n]);
  table($("shelves"), ["Collection or intention", "Times chosen"], shelves, "No collections chosen yet in this range.");
  const s = g("search");
  $("searches").textContent = sum(s) ? \`Bookstore searches: \${fmt(sum(s))} (\${fmt(s.none || 0)} found nothing). The words people search for are never recorded.\` : "No bookstore searches yet in this range.";
  $("shelf").textContent = \`The in-app Books shelf was opened \${fmt(sum(g("books_open")))} time\${sum(g("books_open")) === 1 ? "" : "s"}.\`;

  const fails = Object.entries(g("fail")).filter(([, n]) => n);
  const names = { timeout: "took too long", rateLimit: "too many questions at once", busy: "AI service unavailable", retry: "incomplete answer", network: "visitor's connection", unknown: "other" };
  $("fails").textContent = fails.length
    ? "Answers that failed: " + fails.map(([k, n]) => \`\${fmt(n)} \${names[k] || k}\`).join(", ") + "."
    : "No failed answers in this range.";
}

document.querySelectorAll(".stats-tabs button").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".stats-tabs button").forEach((x) => x.classList.toggle("on", x === b));
    range = b.dataset.r;
    try { localStorage.setItem("rf-stats-range", range); } catch (e) {}
    if (data) render();
  })
);
try {
  const saved = localStorage.getItem("rf-stats-range");
  if (saved) { range = saved; document.querySelectorAll(".stats-tabs button").forEach((x) => x.classList.toggle("on", x.dataset.r === saved)); }
} catch (e) {}

const box = $("nocount");
try { box.checked = localStorage.getItem("rf-nocount") === "1"; } catch (e) { box.disabled = true; }
box.addEventListener("change", () => {
  try { box.checked ? localStorage.setItem("rf-nocount", "1") : localStorage.removeItem("rf-nocount"); } catch (e) {}
});

fetch("/api/stats", { cache: "no-store" })
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((d) => {
    data = d;
    $("updated").textContent = "Updated " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " · pull down to refresh";
    bars($("c-visits"), d.daily.map((x) => x.visits));
    bars($("c-answers"), d.daily.map((x) => x.answers));
    $("ax0").textContent = $("ax1").textContent = short(d.daily[0].date);
    render();
  })
  .catch((e) => {
    $("updated").textContent = "Couldn't load stats";
    const msg = e === 503
      ? "The counter isn't connected yet. In Vercel, open Storage, choose the Upstash database your arcade sites use, and connect it to the restless project. Then redeploy."
      : "Couldn't reach the stats right now. Try again in a minute.";
    ["sources", "pages", "books", "shelves"].forEach((id) => ($(id).innerHTML = \`<p class="fine">\${msg}</p>\`));
  });
</script>`;
  return page({
    headHtml: head({ title: "Stats | Restless.faith", description: "Unlisted dashboard of anonymous Restless.faith visit, question and book-click counts.", path: "/stats", noindex: true }),
    main,
    bodyClass: "page-stats",
    noCount: true,
  });
}

export function renderNotFound() {
  const main = `<header class="topic-head">
  <p class="eyebrow">Page not found</p>
  <h1>We couldn't find that page</h1>
  <p class="lede">But you can still ask your question, or start with one of these.</p>
  <p class="hero-actions"><a class="btn" href="/books">Shop Books</a> <a class="btn btn-outline" href="/ask">Ask a question</a></p>
</header>
<ul class="related hub">
  ${TOPICS.slice(0, 6)
    .map((t) => `<li><a class="card related-card" href="${topicUrl(t)}"><span class="q">${esc(t.question)}</span></a></li>`)
    .join("\n  ")}
</ul>`;
  return page({
    headHtml: head({ title: "Page not found | Restless.faith", description: "That page doesn't exist. Ask a question or browse Catholic questions answered.", path: "/404", noindex: true }),
    main,
    bodyClass: "page-404",
  });
}

export function renderSitemap() {
  const pages = [
    ["/", CATALOG_UPDATED],
    ["/ask", UPDATED],
    ["/questions", UPDATED],
    ...TOPICS.map(topic => [topicUrl(topic), topic.dateModified ?? UPDATED]),
    ["/books", CATALOG_UPDATED],
    ...OWN_BOOKS.map(book => [`/books/${book.id}`, book.dateModified || BOOKS_UPDATED]),
    ["/privacy", UPDATED],
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([path, lastmod]) => `  <url><loc>${SITE}${path}</loc><lastmod>${lastmod}</lastmod></url>`).join("\n")}
</urlset>
`;
}

// --- social reuse (Reel Studio + export) ------------------------------------

export function plainAnswer(topic) {
  return stripRefs(topic.answer);
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// One row per question page, for planning Shorts/Reels and pasting post text.
export function renderSocialCsv() {
  const head = ["question", "short_answer", "video_title", "social_description", "hashtags", "link", "short_link", "page_title", "reel_studio_questions"];
  const rows = TOPICS.map((t) => [
    t.question,
    plainAnswer(t),
    t.social.videoTitle,
    `${t.social.caption} Full answer with sources: ${SITE}/${t.short}`,
    t.social.hashtags.join(" "),
    `${SITE}${topicUrl(t)}`,
    `restless.faith/${t.short}`,
    t.seoTitle,
    t.social.reel.join(" "),
  ]);
  return "\ufeff" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

// Reel Studio question slug → its question page, so post text links there.
export function renderReelTopicLinks() {
  const map = {};
  for (const t of TOPICS) for (const slug of t.social.reel) map[slug] = { short: t.short, question: t.question };
  return `// Generated at build time from content/topic-index.js — do not edit.\nwindow.REEL_TOPICS = ${JSON.stringify(map, null, 1)};\n`;
}

// File name → contents. With cleanUrls on Vercel, questions/x.html is served at /questions/x.
export function renderSite() {
  const files = {
    "index.html": renderHome(),
    "questions.html": renderHub(),
    "books.html": renderBooks(),
    "privacy.html": renderPrivacy(),
    "404.html": renderNotFound(),
    "stats.html": renderStats(),
    "sitemap.xml": renderSitemap(),
    "reel/topic-links.js": renderReelTopicLinks(),
    "reel/topics.csv": renderSocialCsv(),
  };
  for (const topic of TOPICS) files[`questions/${topic.slug}.html`] = renderTopic(topic);
  for (const book of OWN_BOOKS) files[`books/${book.id}.html`] = renderBook(book);
  return files;
}
