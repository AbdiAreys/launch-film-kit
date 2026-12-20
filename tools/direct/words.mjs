// Shared word lists and text overlap helpers for the direction engine. Pure functions, no IO.

export const STOPWORDS = new Set([
  // Common English function words of 4+ letters
  'about',
  'also',
  'after',
  'again',
  'been',
  'being',
  'from',
  'have',
  'into',
  'just',
  'like',
  'more',
  'most',
  'only',
  'over',
  'same',
  'some',
  'such',
  'than',
  'that',
  'their',
  'them',
  'then',
  'there',
  'these',
  'they',
  'this',
  'those',
  'very',
  'what',
  'when',
  'where',
  'which',
  'while',
  'with',
  'would',
  'your',
  'will',
  'each',
  'every',
  'other',
  'does',
  'make',
  'makes',
  // Film words
  'film',
  'shot',
  'shots',
  'show',
  'shows',
  'screen',
  'frame',
  'scene',
]);

/** Content words of a piece of text: lowercase, 4+ characters, not a stopword. */
export const contentWords = (text) =>
  new Set(
    String(text ?? '')
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length >= 4 && !STOPWORDS.has(w)),
  );

/** Content words shared by two strings, and their share of the smaller set. */
export const overlap = (a, b) => {
  const A = contentWords(a);
  const B = contentWords(b);
  if (!A.size || !B.size) return {shared: [], share: 0};
  const shared = [...A].filter((w) => B.has(w));
  return {shared, share: shared.length / Math.min(A.size, B.size)};
};

export const HYPE = new Set([
  'seamless',
  'seamlessly',
  'powerful',
  'intuitive',
  'effortless',
  'effortlessly',
  'revolutionary',
  'innovative',
  'cutting-edge',
  'next-generation',
  'game-changing',
  'robust',
  'elegant',
  'stunning',
  'magical',
  'smart',
  'simple',
  'easy',
  'best-in-class',
  'world-class',
  'leading',
  'ultimate',
  'beautiful',
  'amazing',
  'incredible',
  'delightful',
]);
