// Remotion, the way every render command uses it: scan the assets, bundle once, render a frame range to H.264.
// The Remotion packages load only when a command actually renders, so --help and the checks start fast.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {CHROMIUM, FRAME_TIMEOUT, ROOT, filmIds, needDeps, stamp} from './lib.mjs';
import {scan} from './scan.mjs';

/** The film a composition belongs to: `acme`, `acme-60` and `acme-still-card` are all acme's. Undefined when there is none. */
export const filmOf = (id, ids = filmIds()) => ids.filter((film) => id === film || id.startsWith(`${film}-`)).sort((a, b) => b.length - a.length)[0];

/** Which file of films/ a bundle for `film` takes in: that film's own, so an unfinished film cannot stop another from rendering. */
export const ofFilm = (film, regExp) => new RegExp(regExp.source.replace('[^/]+', film));

/** Tells the bundle which film is being rendered, so src/Root.tsx finds that film only and src/engine/fonts.ts loads its fonts and
 * leaves the others alone, and whether it is a light render, so Shutter.tsx draws fewer samples. */
export const onlyFilm = (webpack, film, light = false) => (config) => {
  const say = {...(film ? {LAUNCH_FILM: JSON.stringify(film)} : {}), ...(light ? {LAUNCH_LIGHT: 'true'} : {})};
  const plugins = [];
  if (Object.keys(say).length) plugins.push(new webpack.DefinePlugin(say));
  if (film)
    plugins.push(
      new webpack.ContextReplacementPlugin(/[\\/]films$/, (found) => {
        if (found.regExp) found.regExp = ofFilm(film, found.regExp);
      }),
    );
  return plugins.length ? {...config, plugins: [...(config.plugins ?? []), ...plugins]} : config;
};

/** Bundles `film` alone, or every film when it is left out. Without `outDir` the bundle is a temporary
 * folder of 100 MB or more, removed when the command ends. */
export const bundleFilm = async (film, outDir, {light = false} = {}) => {
  needDeps();
  scan();
  const {bundle, webpack} = await import('@remotion/bundler');
  const dir = await bundle({entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public'), webpackOverride: onlyFilm(webpack, film, light), ...(outDir ? {outDir} : {})});
  if (!outDir && path.dirname(path.resolve(dir)) === path.resolve(os.tmpdir())) {
    const remove = () => {
      try {
        fs.rmSync(dir, {recursive: true, force: true, maxRetries: 3});
      } catch {
        // still open in the browser; the next clean-up of the temp folder takes it
      }
    };
    process.once('exit', remove);
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(1));
  }
  return dir;
};

export const pickComposition = async (serveUrl, id, browser, inputProps = {}) => {
  const {selectComposition} = await import('@remotion/renderer');
  try {
    return await selectComposition({serveUrl, id, inputProps, puppeteerInstance: browser});
  } catch (e) {
    if (!/Could not find composition/.test(e.message)) throw e;
    throw new Error(`Remotion has no composition "${id}". The films are: ${filmIds().join(', ')}; each also has <film>-60.`);
  }
};

/** The frames of `from` .. `to` (shot names; either may be left out) in a timing, as an inclusive [first, last] range at
 * `rate` frames per 30 fps frame (2 for the 60 fps composition). Null means the whole film. */
export const shotRange = (timing, from, to, rate = 1) => {
  if (!from && !to) return null;
  const shots = timing.shots;
  const need = (name) => {
    if (!shots[name]) throw new Error(`There is no shot "${name}". The shots are: ${Object.keys(shots).join(', ')}.`);
    return shots[name];
  };
  const a = from ? need(from).from : 0;
  const b = to ? need(to).to : timing.grid.total;
  if (b <= a) throw new Error(`"${to}" comes before "${from}" in the film.`);
  return [a * rate, b * rate - 1];
};

/** Renders a frame range of a composition to an H.264 file, printing a line about every second of picture. */
/** The nearest scale that gives a whole, even width and height at 16:9: 0.6667 would ask the encoder for 720.036 lines, and it refuses. */
export const evenScale = (scale) => Math.max(1, Math.round(scale * 60)) / 60;

export const renderVideo = async ({serveUrl, composition, out, scale = 1, crf = 18, imageFormat = 'jpeg', range = null, muted = false, concurrency = null, browser, label = ''}) => {
  const {renderMedia} = await import('@remotion/renderer');
  fs.mkdirSync(path.dirname(out), {recursive: true});
  const t0 = Date.now();
  let last = -1;
  const total = range ? range[1] - range[0] + 1 : composition.durationInFrames;
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    outputLocation: out,
    crf,
    colorSpace: 'bt709',
    imageFormat,
    ...(imageFormat === 'jpeg' ? {jpegQuality: 92} : {}),
    scale: evenScale(scale),
    muted,
    overwrite: true,
    concurrency,
    frameRange: range,
    puppeteerInstance: browser,
    chromiumOptions: CHROMIUM,
    timeoutInMilliseconds: FRAME_TIMEOUT,
    onProgress: ({renderedFrames}) => {
      const k = Math.floor(renderedFrames / composition.fps);
      if (k !== last) {
        last = k;
        const s = (Date.now() - t0) / 1000;
        console.log(`${stamp()}  ${label}${renderedFrames}/${total} frames  ${(renderedFrames / Math.max(0.1, s)).toFixed(1)} fps`);
      }
    },
  });
  return (Date.now() - t0) / 1000;
};
