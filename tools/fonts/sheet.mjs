// Draws a film's real words in several sets of fonts side by side, one 16:9 frame each, so the choice is made by looking.
import fs from 'node:fs';
import path from 'node:path';
import {launchBrowser} from '../capture/cdp.mjs';
import {getFont, parseChoice} from './store.mjs';

const html = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

/** "voice=young-serif:400 worker=overpass detail=overpass-mono" as [{name, id, weights}]. */
export const parseSet = (text) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => {
      const i = part.indexOf('=');
      if (i < 1) throw new Error(`"${part}" needs a name in front: voice=${part}`);
      return {name: part.slice(0, i), ...parseChoice(part.slice(i + 1))};
    });

/** `sets` are parsed sets; `words` is {name, lines, small, data, cast}: cast maps a font's name to the words it is for. */
export const drawSheet = async ({sets, words, ground, ink, accent, out}) => {
  const W = 960;
  const H = 540;
  const css = [];
  const cells = [];
  for (const [n, set] of sets.entries()) {
    const use = {};
    for (const choice of set) {
      const {font, files} = await getFont(choice);
      const family = `s${n}-${choice.name}`;
      for (const f of font.files) css.push(`@font-face{font-family:"${family}";font-style:${f.style};font-weight:${f.weight};src:url(data:font/woff2;base64,${files.find((x) => x.name === f.file).buf.toString('base64')})}`);
      const [a, b = a] = font.files[0].weight.split(' ').map(Number);
      const weight = choice.weights[0]?.weight ?? Math.min(b, Math.max(a, choice.name === 'voice' ? 600 : 400));
      use[choice.name] = {css: `font-family:"${family}";font-weight:${weight}`, label: `${font.family}${font.files[0].weight.includes(' ') || font.files.length > 1 ? ` ${weight}` : ''}`};
    }
    const voice = use.voice ?? Object.values(use)[0];
    const worker = use.worker ?? voice;
    const detail = use.detail ?? worker;
    const extra = Object.entries(use).filter(([k]) => !['voice', 'worker', 'detail'].includes(k));
    const body = extra.length
      ? `<div class=cast>${extra.map(([k, u]) => `<div><div data-fit=1 style='${u.css};font-size:84px'>${html(words.cast?.[k] ?? k).replace(' / ', '<br>')}</div><i>${html(u.label)}</i></div>`).join('')}</div>`
      : `<div class=big data-fit=1 style='${voice.css}'>${words.lines.map(html).join('<br>')}</div>
         <div class=low><div style='${voice.css};font-size:52px;letter-spacing:-.02em;color:${accent}'>${html(words.name)}</div><div style='${worker.css};font-size:23px;line-height:1.35;width:380px'>${html(words.small)}</div><div style='${detail.css};font-size:22px'>${html(words.data)}</div></div>`;
    cells.push(`<section>${body}<footer>${String.fromCharCode(65 + n)}&ensp;${[...new Set(Object.values(use).map((u) => u.label))].map(html).join(' / ')}</footer></section>`);
  }
  const rows = Math.ceil(cells.length / 2);
  const page = `<style>${css.join('')}*{box-sizing:border-box;margin:0}body{width:${W * 2 + 12}px;display:grid;grid-template-columns:${W}px ${W}px;gap:12px;background:#777}
section{height:${H}px;background:${ground};color:${ink};position:relative;overflow:hidden;padding:48px 56px}.big{font-size:104px;line-height:1.02;letter-spacing:-.02em;white-space:nowrap;display:inline-block}
.low{position:absolute;left:56px;right:56px;bottom:58px;display:flex;align-items:baseline;justify-content:space-between;gap:30px}footer{position:absolute;left:56px;bottom:16px;font:15px sans-serif;opacity:.6}
.cast{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px 20px;height:400px;align-content:space-evenly}.cast>div{min-width:0}.cast>div>div{white-space:nowrap;display:inline-block;line-height:1.1}i{display:block;font:15px sans-serif;opacity:.6;margin-top:6px}</style>${cells.join('')}`;
  const {page: tab, close} = await launchBrowser({width: W * 2 + 12, height: rows * H + (rows - 1) * 12});
  try {
    await tab.evaluate(`document.body.innerHTML=${JSON.stringify(page)}`);
    await tab.evaluate(
      `Promise.all([...document.fonts].map((f) => f.load())).then(() => { for (const e of document.querySelectorAll('[data-fit]')) { const room = e.parentElement.clientWidth - (e.classList.contains('big') ? 112 : 0); if (e.offsetWidth > room) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * room / e.offsetWidth + 'px'; } return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); })`,
      {awaitPromise: true},
    );
    const {data} = await tab.send('Page.captureScreenshot', {format: 'jpeg', quality: 90});
    fs.mkdirSync(path.dirname(out), {recursive: true});
    fs.writeFileSync(out, Buffer.from(data, 'base64'));
  } finally {
    await close();
  }
  return out;
};
