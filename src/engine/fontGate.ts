// A gate for text measuring. @remotion/google-fonts adds a face to document.fonts only once it has loaded, so until
// then document.fonts.load() finds no matching face, resolves at once, and canvas measures the fallback font. A
// render chunk that starts mid-shot then lays text out with the wrong widths (on the first film this squeezed the
// wordmark in the 4K master, and only the owner's eye caught it). Every font loader registers its promise here, and
// useWidths waits for all of them before it measures.

const pending: Promise<unknown>[] = [];

export const registerFontLoad = (p: Promise<unknown>) => {
  pending.push(p.catch(() => undefined));
};

/** Resolves once every font registered so far has loaded (or failed). */
export const allFontsLoaded = () => Promise.all(pending).then(() => undefined);
