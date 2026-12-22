import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {registerFontLoad} from './fontGate';

// A film's fonts, from files in public/<film>/fonts. `npm run fonts -- use` puts them there and writes fonts.json, so a
// render never goes to the network and never falls back to another font: a file that is missing or broken stops it.

export type FontFile = {file: string; style: string; weight: string};
export type FilmFont = {family: string; ascent: number; descent: number; files: readonly FontFile[]};

/** The film a render command asked for (tools/cli/remotion.mjs puts its name in the bundle). Every film's code is in one bundle, so without
 * this a font missing from another film would stop this one. The studio has no name here and loads them all. */
declare const LAUNCH_FILM: string | undefined;
const only = typeof LAUNCH_FILM === 'undefined' ? undefined : LAUNCH_FILM;

type Facts = {base: number; drop: number; offers: (weight: number, italic: boolean) => boolean; has: string};
const known = new Map<string, Facts>();
const files = new Map<string, FontFile[]>();
const started = new Set<string>();

/** What the type components need to know about a family: where its baseline sits in a line box as tall as the type, how
 * far it hangs below, and which weights the film brought. Null for a family that did not come through `filmFonts`. */
export const fontFacts = (family: string) => known.get(family) ?? null;

const load = (film: string, font: FilmFont, f: FontFile) => {
  const key = `${film}/fonts/${f.file}`;
  if ((only && film !== only) || started.has(key) || typeof FontFace === 'undefined') return;
  started.add(key);
  const handle = delayRender(`font ${key}`);
  const face = new FontFace(font.family, `url(${staticFile(key)}) format('woff2')`, {
    style: f.style,
    weight: f.weight,
    // the same line box on every system: each one reads a different table of the font otherwise
    ascentOverride: `${font.ascent * 100}%`,
    descentOverride: `${font.descent * 100}%`,
    lineGapOverride: '0%',
  });
  const loaded = face.load().then(
    () => {
      document.fonts.add(face);
      continueRender(handle);
    },
    () => cancelRender(new Error(`The film "${film}" has a font file that is missing or broken: public/${key}.${only ? '' : ' All films load together here, so this stops the others too.'} Get it back with: npm run fonts -- fetch ${film}`)),
  );
  registerFontLoad(loaded);
};

/** Loads every font in a film's fonts.json and gives the CSS family of each by the name it has there: `voice`, `worker`,
 * `detail`, and any others the film brought for a moment of their own. */
export const filmFonts = <T extends Record<string, FilmFont>>(film: string, {fonts}: {fonts: T}): Record<keyof T, string> =>
  Object.fromEntries(
    Object.entries(fonts).map(([name, font]) => {
      const css = `'${font.family}'`;
      // one family under two names, or in two films in the studio, has the weights of both
      const all = [...(files.get(css) ?? []), ...font.files];
      files.set(css, all);
      known.set(css, {
        base: (1 - font.ascent + font.descent) / 2,
        drop: font.descent,
        has: all.map((f) => `${f.weight.replace(' ', ' to ')}${f.style === 'italic' ? ' italic' : ''}`).join(', '),
        offers: (weight, italic) =>
          all.some((f) => {
            const [a, b = a] = f.weight.split(' ').map(Number);
            return (f.style === 'italic') === italic && weight >= a && weight <= b;
          }),
      });
      font.files.forEach((f) => load(film, font, f));
      return [name, css];
    }),
  ) as Record<keyof T, string>;
