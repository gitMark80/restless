// Audiobook editions of the Pocket Guides, sold as direct downloads.
//
// Checkout, payment and file delivery are handled by an outside digital-product
// seller (Payhip, Lemon Squeezy, Gumroad…). This site only links to each
// product's checkout page, so the audiobook files themselves never live here.
//
// To put an audiobook on sale:
//   1. Upload it as a product at the seller and copy its checkout link.
//   2. Paste the link into `buyUrl` below (it must start with https://).
//   3. Set `price` if it differs from AUDIOBOOK_PRICE.
// Until `buyUrl` is filled in, the audiobook shows its sample with a
// "Coming soon" label instead of a buy button.
//
// `id` is the matching book in BOOKS (src/books.js). The sample clip is
// public/audio/samples/<id>.mp3 and the square cover is
// public/covers/audio/<id>.webp; scripts/audiobook-assets.sh builds both.

import { BOOKS } from "./books.js";

// Shown on every buy button unless an audiobook sets its own `price`.
// Leave empty to show no price.
export const AUDIOBOOK_PRICE = "";

const LIST = [
  { id: "protestants", minutes: 75, buyUrl: "https://payhip.com/b/u4GOd" },
  { id: "confess-priest", minutes: 78, buyUrl: "https://payhip.com/b/V10qY" },
  { id: "raised-catholic", minutes: 71, buyUrl: "https://payhip.com/b/yPHn8" },
  { id: "online-mass", minutes: 75, buyUrl: "https://payhip.com/b/yRQzd" },
  { id: "the-point", minutes: 95, buyUrl: "https://payhip.com/b/i1NjQ" },
  { id: "jesus-taught", minutes: 87, buyUrl: "https://payhip.com/b/n3Im4" },
  { id: "the-goal", minutes: 71, buyUrl: "https://payhip.com/b/RZLPr" },
  { id: "hate-sin", minutes: 84, buyUrl: "https://payhip.com/b/9IfNH" },
  { id: "idolatry", minutes: 84, buyUrl: "https://payhip.com/b/FDQMU" },
  { id: "sinner-mirror", minutes: 82, buyUrl: "https://payhip.com/b/ijWg0" },
  { id: "seven-sins-seven-virtues", minutes: 85, buyUrl: "https://payhip.com/b/FxeCI" },
  { id: "is-that-what-jesus-meant", minutes: 98, buyUrl: "https://payhip.com/b/qdaCN" },
];

const BOOK_BY_ID = Object.fromEntries(BOOKS.map((book) => [book.id, book]));

export const AUDIOBOOKS = LIST.map((entry) => {
  const book = BOOK_BY_ID[entry.id];
  if (!book) throw new Error(`audiobook ${entry.id}: no matching book in src/books.js`);
  return {
    ...entry,
    book,
    price: entry.price ?? AUDIOBOOK_PRICE,
    sample: `/audio/samples/${entry.id}.mp3`,
    cover: `/covers/audio/${entry.id}.webp`,
  };
}).sort((a, b) => a.book.series - b.book.series);

export const AUDIOBOOK_BY_ID = Object.fromEntries(AUDIOBOOKS.map((audio) => [audio.id, audio]));

// "1 hr 15 min"
export function audiobookLength(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} hr` : "", rest ? `${rest} min` : ""].filter(Boolean).join(" ");
}

// Only a real https link counts as "on sale".
export function audiobookOnSale(audio) {
  return /^https:\/\/\S+$/.test(audio.buyUrl || "");
}
