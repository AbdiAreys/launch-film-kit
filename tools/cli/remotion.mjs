// Remotion, the way every render command uses it: scan the assets, bundle once, render a frame range to H.264.
// The Remotion packages load only when a command actually renders, so --help and the checks start fast.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, needDeps, stamp} from './lib.mjs';
import {scan} from './scan.mjs';

export const bundleFilm = async (outDir) => {
  needDeps();
  scan();
  const {bundle} = await import('@remotion/bundler');
  return bundle({entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public'), ...(outDir ? {outDir} : {})});
};

export const pickComposition = async (serveUrl, id, browser) => {
  const {selectComposition} = await import('@remotion/renderer');
  try {
    return await selectComposition({serveUrl, id, puppeteerInstance: browser});
  } catch (e) {
    throw new Error(`Remotion has no composition "${id}". Films are the folders in films/ that have an index.ts. (${String(e.message).split('\n')[0]})`);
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
    scale,
    muted,
    overwrite: true,
    concurrency,
    frameRange: range,
    puppeteerInstance: browser,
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
