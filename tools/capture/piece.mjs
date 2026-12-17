// `npm run capture -- piece`: one element on a transparent ground at 2.4 to 4 times scale, saved to
// public/<film>/captures/<name>.png and recorded in captures.json with its pixel size.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from '../cli/lib.mjs';
import {launchBrowser} from './cdp.mjs';
import {navigate, screenshot} from './page.mjs';
import {writeCaptureEntry} from './store.mjs';
import {safeName} from './timeline.mjs';

export const parsePieceScale = (raw) => {
  const n = raw === undefined || raw === null || raw === '' ? 3 : Number(raw);
  if (!Number.isFinite(n) || n < 2.4 || n > 4) throw new Error('Scale must be between 2.4 and 4 (for example 3).');
  return n;
};

const nameFromSelector = (selector) => {
  const matches = [...String(selector).matchAll(/[#.]([A-Za-z0-9_-]+)/g)].map((m) => m[1]);
  return safeName(matches[matches.length - 1] ?? 'piece');
};

const pngSize = (file) => {
  const b = fs.readFileSync(file);
  return {width: b.readUInt32BE(16), height: b.readUInt32BE(20)};
};

/** Makes the page around the chosen element transparent, leaving the element's own paint alone. */
const clearGroundAndMeasure = (selector) => {
  let el;
  try {
    el = document.querySelector(selector);
  } catch (e) {
    return {error: `That CSS selector is not valid: ${e.message}`};
  }
  if (!el) return {error: `No element matches "${selector}".`};
  for (let p = el.parentElement; p; p = p.parentElement) {
    p.style.setProperty('background-color', 'transparent', 'important');
    p.style.setProperty('background-image', 'none', 'important');
    p.style.setProperty('background', 'transparent', 'important');
  }
  const r = el.getBoundingClientRect();
  if (r.width < 1 || r.height < 1) return {error: 'The element has no visible box.'};
  return {x: r.left + window.scrollX, y: r.top + window.scrollY, width: r.width, height: r.height};
};

export const runPiece = async ({url, film, selector, name, scale, root = ROOT}) => {
  if (!selector || !String(selector).trim()) throw new Error('Say which element to capture with --select "<css>".');
  const pxScale = parsePieceScale(scale);
  const clipName = safeName(name || nameFromSelector(selector));
  const outDir = path.join(root, 'public', film, 'captures');
  const outFile = path.join(outDir, `${clipName}.png`);
  fs.mkdirSync(outDir, {recursive: true});
  const browser = await launchBrowser({width: 1600, height: 900, scale: pxScale, headless: true});
  try {
    await navigate(browser.page, url);
    await browser.page.send('Emulation.setDefaultBackgroundColorOverride', {color: {r: 0, g: 0, b: 0, a: 0}});
    const box = await browser.page.evaluate(`(${clearGroundAndMeasure.toString()})(${JSON.stringify(selector)})`);
    if (box.error) throw new Error(box.error);
    const png = await screenshot(browser.page, {clip: {x: box.x, y: box.y, width: box.width, height: box.height}});
    fs.writeFileSync(outFile, png);
    const size = pngSize(outFile);
    const entry = writeCaptureEntry(
      film,
      clipName,
      {file: `${film}/captures/${clipName}.png`, kind: 'piece', width: size.width, height: size.height},
      root,
    );
    return {outFile, name: clipName, ...entry};
  } finally {
    await browser.close();
  }
};
