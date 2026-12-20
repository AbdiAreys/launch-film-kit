/** The shots a stretch of film frames falls in, in order. */
export const shotsIn = (shots, from, to) =>
  Object.entries(shots)
    .filter(([, s]) => s.from < to && s.to > from)
    .sort((a, b) => a[1].from - b[1].from)
    .map(([id]) => id);
