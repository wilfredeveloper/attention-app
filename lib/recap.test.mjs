// Run with: pnpm test   (Node strips the TypeScript types itself)
import { test } from "node:test";
import assert from "node:assert/strict";
import { selectBrief, LIMITS } from "./recap.ts";

const T0 = Date.parse("2026-11-26T10:00:00.000Z");
const iso = (minsAfter) => new Date(T0 + minsAfter * 60_000).toISOString();
// one event; `m` minutes after T0. Only the fields selectBrief reads matter.
const ev = (kind, extra = {}, m = 0) => ({ kind, t: iso(m), lesson: "l1", view: "canvas", ...extra });
const board = (over = {}) => ({ notes: [], explored: [], asked: [], ...over });
const names = (b) => b.topics.map((t) => t.name);
const topic = (b, needle) => b.topics.find((t) => t.name.toLowerCase().includes(needle));

test("corroboration outranks volume: a topic touched many ways beats one opened many times", () => {
  const b = selectBrief({
    now: T0,
    lessonTitle: "Softmax",
    board: board({
      notes: [{ topic: "softmax", text: "turns scores into probabilities", clips: ["exp over sum of exp"] }],
      asked: [],
    }),
    events: [
      ev("ask", { term: "softmax", text: "why exp?", section: "S", level: "mid" }, 1),
      ev("recall", { term: "softmax", card: "c", had: false }, 2),
      // entropy: opened five times, one kind of reason
      ev("explore", { term: "entropy", context: "surprise", section: "S", from: null, card: "c2", seenBefore: false }, 3),
      ev("explore", { term: "entropy", context: "surprise", section: "S", from: null, card: "c2", seenBefore: true }, 4),
      ev("explore", { term: "entropy", context: "surprise", section: "S", from: null, card: "c2", seenBefore: true }, 5),
    ],
  });
  assert.ok(b, "a brief is made");
  assert.equal(b.topics[0].name, "softmax");
  assert.ok(b.topics[0].score > (topic(b, "entropy")?.score ?? 0), "softmax outscores entropy");
  // softmax reasons: noted, clipped, asked, missed — all distinct
  assert.deepEqual([...b.topics[0].why].sort(), ["asked", "clipped", "missed", "noted"]);
});

test("board and log merge into one topic by containment; the more specific name wins", () => {
  const b = selectBrief({
    now: T0,
    lessonTitle: "Training",
    board: board({ explored: ["gradient"], notes: [{ topic: "bias", text: "the offset", clips: [] }] }),
    events: [ev("explore", { term: "gradient descent", context: "step downhill", section: "S", from: null, card: "c", seenBefore: false }, 1)],
  });
  assert.ok(b);
  const grad = b.topics.filter((t) => t.name.toLowerCase().includes("gradient"));
  assert.equal(grad.length, 1, "gradient and gradient descent are one topic");
  assert.equal(grad[0].name, "gradient descent", "the longer, more specific name is kept");
});

test("too thin: fewer than minTopics surviving topics yields null", () => {
  assert.equal(selectBrief({ now: T0, lessonTitle: "L", board: undefined, events: [] }), null);
  // a lot of reading but only one topic touched → still null (nothing to tie together)
  const one = selectBrief({
    now: T0,
    lessonTitle: "L",
    board: board({ explored: ["osmosis"] }),
    events: [ev("read", { section: "S", secs: 600 }, 0)],
  });
  assert.equal(one, null);
});

test("caps hold: at most LIMITS.topics topics and LIMITS.words words each", () => {
  const b = selectBrief({
    now: T0,
    lessonTitle: "L",
    board: board({
      explored: ["alpha", "beta", "gamma", "delta", "epsilon", "zeta"],
      notes: [{ topic: "alpha", text: "a note", clips: ["c1", "c2", "c3", "c4", "c5"] }],
    }),
    events: [],
  });
  assert.ok(b);
  assert.ok(b.topics.length <= LIMITS.topics, `<= ${LIMITS.topics} topics`);
  for (const t of b.topics) assert.ok(t.words.length <= LIMITS.words, `<= ${LIMITS.words} words`);
  const alpha = topic(b, "alpha");
  assert.ok(alpha && alpha.words.length === LIMITS.words, "a topic with many clips keeps exactly LIMITS.words of them");
});

test("stats come only from the log", () => {
  const b = selectBrief({
    now: T0,
    lessonTitle: "L",
    board: board({ explored: ["pixels", "codes"] }),
    events: [
      ev("read", { section: "S", secs: 120 }, 0),
      ev("read", { section: "S", secs: 180 }, 1),
      ev("explore", { term: "pixels", context: "", section: "S", from: null, card: "c", seenBefore: false }, 2),
      ev("ask", { term: "codes", text: "?", section: "S", level: "mid" }, 3),
      ev("quiz", { section: "S", q: "q1", right: true, first: true, fromGap: false }, 4),
      ev("quiz", { section: "S", q: "q2", right: false, first: true, fromGap: false }, 5),
    ],
  });
  assert.ok(b);
  assert.deepEqual(b.stats, { minutes: 5, opened: 1, asked: 1, quizRight: 1, quizTotal: 2 });
});

test("a whole sentence (an asked passage) is not a topic on its own, but corroborates one it names", () => {
  const sentence = "an outcome you gave probability p costs minus log two of p bits to write down";
  const b = selectBrief({
    now: T0,
    lessonTitle: "Bits",
    board: board({ explored: ["entropy", "arithmetic coding"] }),
    events: [
      ev("ask", { term: sentence, text: "why?", section: "S", level: "mid" }, 1), // long, matches nothing → dropped
      ev("ask", { term: "what sets the entropy floor", section: "S", text: "?", level: "mid" }, 2), // contains "entropy" → corroborates it
    ],
  });
  assert.ok(b);
  assert.ok(!names(b).some((n) => n.length > 48), "no sentence-length topic names");
  assert.ok(topic(b, "entropy").why.includes("asked"), "the asked passage mentioning entropy boosted it");
});

test("wins are celebrated, not only gaps: recall right and a right quiz read as mastered", () => {
  const b = selectBrief({
    now: T0,
    lessonTitle: "L",
    board: board({ explored: ["backprop"] }),
    events: [
      ev("recall", { term: "attention", card: "c", had: true }, 1),
      ev("quiz", { section: "S", q: "q", right: true, first: true, fromGap: true, term: "attention" }, 2),
    ],
  });
  assert.ok(b);
  assert.ok(topic(b, "attention").why.includes("mastered"), "attention is a mastered win");
  assert.ok(names(b).some((n) => n.includes("backprop")), "and the opened topic is there too");
});
