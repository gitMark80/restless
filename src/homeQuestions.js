// The questions the home page opens with. Tapping one shows its short answer
// (content/short-answers.js), the sources that answer cites, and one of our
// books that goes deeper. Pure data; rendered by HomeAnswers in App.jsx.

import { TOPIC_INDEX, topicUrl } from "../content/topic-index.js";
import { SHORT_ANSWERS } from "../content/short-answers.js";
import { parseRef, refsIn, stripRefs } from "../content/refs.js";
import { BOOKS, JOURNALS, PLANNERS, COOKBOOKS, PUZZLES } from "./books.js";

// Which questions, in which order: the `short` names from
// content/topic-index.js. Only questions whose short answer cites a source
// belong here (npm test checks), because showing the source is the point.
export const HOME_SHORTS = ["saints", "eucharist", "confession", "peter", "rosary", "become-catholic"];

const OWN_BOOKS = [...BOOKS, ...JOURNALS, ...PLANNERS, ...COOKBOOKS, ...PUZZLES];

export function buildHomeQuestions(shorts = HOME_SHORTS) {
  const shown = new Set();
  return shorts.map((short) => {
    const topic = TOPIC_INDEX.find((t) => t.short === short);
    if (!topic) throw new Error(`Home question "${short}" is not in content/topic-index.js`);
    const marked = SHORT_ANSWERS[topic.slug];
    if (!marked) throw new Error(`No short answer for ${topic.slug}`);

    const sources = [];
    for (const ref of new Set(refsIn(marked))) {
      const source = parseRef(ref);
      if (source) sources.push({ kind: source.kind, label: source.label, href: source.href });
    }

    // One of our own books from the topic's picks. Prefer one that an earlier
    // question hasn't already shown, so the list introduces six books, not two.
    const picks = topic.books.map((id) => OWN_BOOKS.find((b) => b.id === id)).filter(Boolean);
    const book = picks.find((b) => !shown.has(b.id)) || picks[0] || null;
    if (book) shown.add(book.id);

    return {
      short: topic.short,
      question: topic.question,
      answer: stripRefs(marked),
      sources,
      url: topicUrl(topic),
      book,
    };
  });
}

export const HOME_QUESTIONS = buildHomeQuestions();
export const QUESTION_COUNT = TOPIC_INDEX.length;
