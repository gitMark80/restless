// Citation marks in the question content: [[John 6:53-56]] and [[CCC 1374]].
// Shared by the static pages (scripts/site-pages.mjs) and the app's home page
// (src/homeQuestions.js), so a citation links to the same place everywhere.

// USCCB Bible URLs use these book slugs.
const BIBLE_SLUGS = {
  Genesis: "genesis", Deuteronomy: "deuteronomy", Isaiah: "isaiah", Malachi: "malachi", Psalm: "psalms",
  Matthew: "matthew", Mark: "mark", Luke: "luke", John: "john", Acts: "acts", Romans: "romans",
  "1 Corinthians": "1corinthians", "2 Corinthians": "2corinthians", Galatians: "galatians", Ephesians: "ephesians",
  "1 Timothy": "1timothy", "2 Thessalonians": "2thessalonians", Hebrews: "hebrews", James: "james",
  "1 Peter": "1peter", Revelation: "revelation",
};
const SCRIPTURE_REF = /^((?:\d )?[A-Z][a-z]+) (\d+)(?::(\d+)(?:-(\d+))?)?$/;

export function parseRef(ref) {
  const ccc = /^CCC (\d{1,4})$/.exec(ref);
  if (ccc) {
    const n = Number(ccc[1]);
    if (n < 1 || n > 2865) return null;
    return { kind: "ccc", label: `Catechism ${n}`, long: `Catechism of the Catholic Church, §${n}`, href: `/api/source?ccc=${n}`, sort: n };
  }
  const m = SCRIPTURE_REF.exec(ref);
  if (!m || !BIBLE_SLUGS[m[1]]) return null;
  const [, book, chapter, verse] = m;
  const href = `https://bible.usccb.org/bible/${BIBLE_SLUGS[book]}/${chapter}${verse ? `?${verse}=` : ""}`;
  return { kind: "bible", label: ref.replace("-", "–"), long: ref.replace("-", "–"), href };
}

export function refsIn(text) {
  return [...String(text).matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]);
}

// The same text with the citation marks taken out, for reading or sharing.
export function stripRefs(text) {
  return String(text).replace(/\s*\[\[[^\]]+\]\]/g, "").replace(/\s+([.,;])/g, "$1").trim();
}
