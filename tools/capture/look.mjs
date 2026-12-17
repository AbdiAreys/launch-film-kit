// `npm run capture -- look`: opens a page at 1600x900 and device scale 2.4, saves the viewport and full page, finds
// the logo, and writes brand.json with the colours the page actually paints, its fonts, radii and headlines.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {which} from '../cli/lib.mjs';
import {launchBrowser} from './cdp.mjs';
import {navigate, screenshot} from './page.mjs';

const pngSize = (file) => {
  const b = fs.readFileSync(file);
  return {width: b.readUInt32BE(16), height: b.readUInt32BE(20)};
};

const hexOf = (r, g, b) => `#${[r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')}`;
const rgbOfHex = (hex) => {
  const h = String(hex).replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
};
const hexDistance = (a, b) => {
  const [ar, ag, ab] = rgbOfHex(a);
  const [br, bg, bb] = rgbOfHex(b);
  return Math.hypot(ar - br, ag - bg, ab - bb);
};

/** Reads an RGB buffer, groups close colours, and returns the most painted colours with their share of the page. */
export const topColours = (rgb, count = 8) => {
  const total = Math.floor(rgb.length / 3);
  if (!total) return [];
  const buckets = new Map();
  for (let i = 0; i < total * 3; i += 3) {
    const r = rgb[i];
    const g = rgb[i + 1];
    const b = rgb[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const cur = buckets.get(key) ?? {count: 0, sr: 0, sg: 0, sb: 0};
    cur.count++;
    cur.sr += r;
    cur.sg += g;
    cur.sb += b;
    buckets.set(key, cur);
  }
  const sorted = [...buckets.values()].sort((a, b) => b.count - a.count);
  const clusters = [];
  for (const bucket of sorted) {
    const c = {
      count: bucket.count,
      r: bucket.sr / bucket.count,
      g: bucket.sg / bucket.count,
      b: bucket.sb / bucket.count,
      sr: bucket.sr,
      sg: bucket.sg,
      sb: bucket.sb,
    };
    let merged = false;
    for (const group of clusters) {
      if (Math.hypot(group.r - c.r, group.g - c.g, group.b - c.b) <= 22) {
        group.count += c.count;
        group.sr += c.sr;
        group.sg += c.sg;
        group.sb += c.sb;
        group.r = group.sr / group.count;
        group.g = group.sg / group.count;
        group.b = group.sb / group.count;
        merged = true;
        break;
      }
    }
    if (!merged) clusters.push(c);
  }
  clusters.sort((a, b) => b.count - a.count);
  return clusters.slice(0, count).map((c) => ({
    hex: hexOf(c.r, c.g, c.b),
    share: Math.round((c.count / total) * 10000) / 10000,
    _rgb: [c.r, c.g, c.b],
  }));
};

const normaliseHex = (value) => {
  if (typeof value !== 'string') return null;
  const m = value.trim().toLowerCase().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (!m) return null;
  return m[1].length === 3 ? `#${m[1].split('').map((c) => c + c).join('')}` : `#${m[1]}`;
};

const uniq = (list) => [...new Set(list.filter(Boolean))];

const topWeighted = (entries, weightKey) => {
  const totals = new Map();
  for (const e of entries ?? []) {
    const color = normaliseHex(e.color);
    if (!color) continue;
    totals.set(color, (totals.get(color) ?? 0) + (Number(e[weightKey]) || 0));
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

/** Turns the raw page style summary and pixels into the brand.json object. */
export const analyseBrand = ({url, info, rgb, logo}) => {
  const pixels = topColours(rgb, 8);
  const backgrounds = info.backgrounds ?? [];
  const largest = backgrounds[0]?.area ?? 0;
  const groundEntries = backgrounds.filter((e, i) => i === 0 || e.area >= largest * 0.02).slice(0, 10);
  const grounds = uniq(groundEntries.map((e) => normaliseHex(e.color)));
  const texts = uniq((info.textColors ?? []).map((e) => normaliseHex(e.color)));
  const buttonColours = uniq((info.buttons ?? []).flatMap((b) => [normaliseHex(b.bg), normaliseHex(b.color)]));
  const linkColours = uniq((info.links ?? []).map((l) => normaliseHex(l.color)));
  const pools = [
    ['ground', grounds],
    ['text', texts],
    ['buttons', buttonColours],
    ['links', linkColours],
  ];
  const colours = pixels.map((p, i) => {
    const distances = pools
      .map(([label, pool]) => ({label, d: pool.length ? Math.min(...pool.map((c) => hexDistance(p.hex, c))) : Infinity}))
      .sort((a, b) => a.d - b.d);
    const best = distances[0].d;
    let used = distances.filter((x) => x.d <= best + 6 && x.d <= 34).map((x) => x.label);
    if (!used.length) {
      if (best <= 72) used = [distances[0].label];
      else used = [i === 0 || p.share > 0.5 ? 'ground' : p._rgb[0] + p._rgb[1] + p._rgb[2] > 384 ? 'ground' : 'text'];
    }
    return {hex: p.hex, share: p.share, used};
  });

  const fontMap = new Map();
  for (const f of info.fonts ?? []) {
    const family = String(f.family ?? '').trim();
    if (!family) continue;
    const group = fontMap.get(family) ?? {family, chars: 0, weights: new Map(), sizes: new Map(), sample: f.sample ?? ''};
    const chars = Number(f.chars) || 0;
    group.chars += chars;
    group.weights.set(String(f.weight), (group.weights.get(String(f.weight)) ?? 0) + chars);
    group.sizes.set(String(f.size), (group.sizes.get(String(f.size)) ?? 0) + chars);
    if (!group.sample && f.sample) group.sample = f.sample;
    fontMap.set(family, group);
  }
  const fonts = [...fontMap.values()]
    .sort((a, b) => b.chars - a.chars)
    .slice(0, 15)
    .map((g) => ({
      family: g.family,
      weights: [...g.weights.keys()].sort((a, b) => Number(a) - Number(b) || a.localeCompare(b)),
      sizes: [...g.sizes.keys()].sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b)),
    }));

  const buttonWeighted = (info.buttons ?? []).filter((b) => normaliseHex(b.bg)).map((b) => ({color: b.bg, area: b.area}));
  const linkWeighted = (info.links ?? []).map((l) => ({color: l.color, weight: String(l.text ?? '').length || 1}));
  const roles = {
    ground: topWeighted(info.backgrounds ?? [], 'area'),
    text: topWeighted(info.textColors ?? [], 'chars'),
    buttons: topWeighted(buttonWeighted, 'area') ?? uniq((info.buttons ?? []).map((b) => normaliseHex(b.bg)))[0] ?? null,
    links: topWeighted(linkWeighted, 'weight') ?? topWeighted(info.links ?? [], 'area') ?? linkColours[0] ?? null,
  };

  return {
    url,
    title: String(info.title ?? '').trim(),
    h1: String(info.h1 ?? '').trim(),
    headlines: (info.headlines ?? []).slice(0, 12),
    colours,
    roles,
    fonts,
    borderRadii: (info.radii ?? []).slice(0, 16),
    logo: logo ?? null,
    note: 'These are what the site uses today, not what the film must use.',
  };
};

// Runs inside the page. It only reads computed styles and visible text; nothing is stored or sent anywhere.
function collectPageInfo() {
  const toHex = (value) => {
    if (!value || value === 'transparent') return null;
    const m = String(value).match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)$/i);
    if (!m) return null;
    let alpha = 1;
    if (m[4] !== undefined) alpha = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    if (alpha <= 0.01) return null;
    return '#' + [m[1], m[2], m[3]].map((n) => Math.max(0, Math.min(255, Math.round(Number(n)))).toString(16).padStart(2, '0')).join('');
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.01;
  };
  const normText = (value) => String(value || '').replace(/\s+/g, ' ').trim();
  const headlines = [];
  const seenHeadlines = new Set();
  for (const el of document.querySelectorAll('h1,h2,h3,h4,[role="heading"]')) {
    if (!visible(el)) continue;
    const text = normText(el.innerText || el.textContent);
    if (!text || seenHeadlines.has(text)) continue;
    seenHeadlines.add(text);
    headlines.push(text);
    if (headlines.length >= 12) break;
  }
  const h1El = Array.from(document.querySelectorAll('h1')).find(visible);
  const h1 = h1El ? normText(h1El.innerText || h1El.textContent) : (headlines[0] || '');
  const bgMap = new Map();
  const textMap = new Map();
  const fontMap = new Map();
  const radiusMap = new Map();
  const buttons = [];
  const links = [];
  const addBg = (el) => {
    if (!visible(el)) return;
    const cs = getComputedStyle(el);
    const color = toHex(cs.backgroundColor);
    if (!color) return;
    const r = el.getBoundingClientRect();
    const cur = bgMap.get(color) ?? {color, area: 0};
    cur.area += r.width * r.height;
    bgMap.set(color, cur);
  };
  addBg(document.documentElement);
  if (document.body) addBg(document.body);
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const bg = toHex(cs.backgroundColor);
    if (bg) {
      const cur = bgMap.get(bg) ?? {color: bg, area: 0};
      cur.area += rect.width * rect.height;
      bgMap.set(bg, cur);
    }
    const direct = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join(' ');
    const text = normText(direct);
    const isField = ['input', 'button', 'textarea', 'select'].includes(tag);
    if (text || isField) {
      const fontKey = `${cs.fontFamily}|${cs.fontWeight}|${cs.fontSize}`;
      const font = fontMap.get(fontKey) ?? {family: cs.fontFamily, weight: cs.fontWeight, size: cs.fontSize, chars: 0, sample: ''};
      font.chars += Math.max(text.length, isField ? 1 : 0);
      if (!font.sample) font.sample = (text || el.value || el.getAttribute('placeholder') || '').slice(0, 40);
      fontMap.set(fontKey, font);
      if (text) {
        const color = toHex(cs.color);
        if (color) {
          const entry = textMap.get(color) ?? {color, chars: 0, sample: text.slice(0, 40)};
          entry.chars += text.length;
          if (!entry.sample) entry.sample = text.slice(0, 40);
          textMap.set(color, entry);
        }
      }
    }
    const radiusParts = String(cs.borderRadius || '').split(/\s+/).filter(Boolean);
    if (radiusParts.some((p) => parseFloat(p) > 0)) {
      const value = radiusParts.every((p) => p === radiusParts[0]) ? radiusParts[0] : radiusParts.join(' ');
      radiusMap.set(value, (radiusMap.get(value) ?? 0) + 1);
    }
    const isButton = tag === 'button' || el.getAttribute('role') === 'button' || (tag === 'input' && ['submit', 'button'].includes(el.type)) || el.matches('a[role="button"], a.btn, a[class*="btn"]');
    if (isButton) {
      buttons.push({
        bg: toHex(cs.backgroundColor),
        color: toHex(cs.color),
        border: toHex(cs.borderTopColor),
        text: normText(el.innerText || el.value || el.getAttribute('aria-label') || '').slice(0, 50),
        area: Math.round(rect.width * rect.height),
      });
    }
    if (tag === 'a' && el.hasAttribute('href')) {
      links.push({color: toHex(cs.color), text: normText(el.innerText || el.textContent).slice(0, 60), area: Math.round(rect.width * rect.height)});
    }
  }
  return {
    title: document.title,
    h1,
    headlines,
    backgrounds: [...bgMap.values()].sort((a, b) => b.area - a.area).slice(0, 30).map((x) => ({color: x.color, area: Math.round(x.area)})),
    textColors: [...textMap.values()].sort((a, b) => b.chars - a.chars).slice(0, 30),
    fonts: [...fontMap.values()].sort((a, b) => b.chars - a.chars).slice(0, 80),
    radii: [...radiusMap.entries()].sort((a, b) => b[1] - a[1]).map(([value, count]) => ({value, count})).slice(0, 20),
    buttons: buttons.slice(0, 40),
    links: links.slice(0, 40),
  };
}

// Runs inside the page. Finds the best inline logo SVG and header image, plus og:image as a fallback.
function findLogo() {
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width >= 12 && r.height >= 12 && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.01;
  };
  const classText = (el) => {
    const c = el.getAttribute && el.getAttribute('class');
    return typeof c === 'string' ? c : '';
  };
  const hint = (el) => {
    const s = [el.id, classText(el), el.getAttribute && el.getAttribute('aria-label'), el.getAttribute && el.getAttribute('alt'), el.getAttribute && el.getAttribute('src')]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return /logo|brand|wordmark|mark/.test(s);
  };
  const inHeader = (el) => Boolean(el.closest('header,[role="banner"]'));
  const score = (el) => {
    const r = el.getBoundingClientRect();
    let s = 0;
    if (inHeader(el)) s += 60;
    if (hint(el)) s += 40;
    const a = el.closest('a');
    if (a) {
      const href = (a.getAttribute('href') || '').trim();
      if (href === '/' || href === './' || href === '' || /^index\.html?$/i.test(href)) s += 20;
    }
    if (r.top < 180) s += 10;
    if (r.width >= 24 && r.height >= 16) s += 10;
    return s;
  };
  let svg = null;
  for (const el of document.querySelectorAll('svg')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    const s = score(el);
    if (!svg || s > svg.score) {
      const clone = el.cloneNode(true);
      if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', `0 0 ${Math.round(r.width)} ${Math.round(r.height)}`);
      svg = {score: s, text: new XMLSerializer().serializeToString(clone)};
    }
  }
  let img = null;
  for (const el of document.querySelectorAll('img')) {
    if (!visible(el)) continue;
    const src = el.currentSrc || el.src;
    if (!src) continue;
    const s = score(el);
    if (!img || s > img.score) img = {score: s, src};
  }
  const meta = document.querySelector('meta[property="og:image"],meta[name="og:image"]');
  let og = null;
  if (meta && meta.content) {
    try {
      og = new URL(meta.content, location.href).href;
    } catch {
      og = null;
    }
  }
  return {
    svg: svg && svg.score >= 30 ? svg : null,
    img: img && img.score >= 30 ? img : null,
    og,
  };
}

const MIME_EXT = {
  'image/svg+xml': 'svg',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
};

const extFromName = (name) => {
  const m = String(name).split(/[?#]/)[0].match(/\.([a-z0-9]{2,5})$/i);
  return m ? m[1].toLowerCase() : null;
};

const readRemote = async (src, baseUrl) => {
  if (src.startsWith('data:')) {
    const m = src.match(/^data:([^;,]+)?(;base64)?,(.*)$/s);
    if (!m) throw new Error('Bad data URL for the logo.');
    const mime = (m[1] || '').toLowerCase();
    const bytes = m[2] ? Buffer.from(m[3], 'base64') : Buffer.from(decodeURIComponent(m[3]));
    return {bytes, mime};
  }
  const url = new URL(src, baseUrl);
  if (url.protocol === 'file:') {
    return {bytes: fs.readFileSync(fileURLToPath(url)), mime: ''};
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('The logo URL is not http, https or file.');
  const res = await fetch(url.href, {signal: AbortSignal.timeout(20000), redirect: 'follow'});
  if (!res.ok) throw new Error(`The logo download failed (${res.status}).`);
  return {bytes: Buffer.from(await res.arrayBuffer()), mime: (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()};
};

const captureLogo = async (page, outDir, baseUrl) => {
  const found = await page.evaluate(`(${findLogo.toString()})()`);
  const tries = [];
  if (found.svg) tries.push({kind: 'svg', score: found.svg.score, svg: found.svg.text});
  if (found.img) tries.push({kind: 'image', score: found.img.score, src: found.img.src});
  tries.sort((a, b) => b.score - a.score);
  for (const item of tries) {
    try {
      if (item.kind === 'svg') {
        fs.writeFileSync(path.join(outDir, 'logo.svg'), item.svg.endsWith('\n') ? item.svg : item.svg + '\n');
        return 'logo.svg';
      }
      const {bytes, mime} = await readRemote(item.src, baseUrl);
      const ext = MIME_EXT[mime] || extFromName(new URL(item.src, baseUrl).href) || 'png';
      const name = `logo.${ext}`;
      fs.writeFileSync(path.join(outDir, name), bytes);
      return name;
    } catch {
      // try the next candidate, ending with og:image
    }
  }
  if (found.og) {
    try {
      const {bytes, mime} = await readRemote(found.og, baseUrl);
      const ext = MIME_EXT[mime] || extFromName(found.og) || 'png';
      const name = `logo.${ext}`;
      fs.writeFileSync(path.join(outDir, name), bytes);
      return name;
    } catch {
      // no logo then
    }
  }
  return null;
};

/** Decodes a PNG to raw RGB with ffmpeg. */
export const pngToRgb = (file) => {
  const ffmpeg = which('ffmpeg') || 'ffmpeg';
  const r = spawnSync(ffmpeg, ['-v', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], {maxBuffer: 1 << 29, windowsHide: true});
  if (r.error) throw new Error(`ffmpeg could not be started: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffmpeg could not read ${path.basename(file)}: ${String(r.stderr || '').trim().split('\n')[0]}`);
  return r.stdout;
};

export const runLook = async ({url, film, root, logoSaver = captureLogo}) => {
  const outDir = path.join(root, 'out', film, 'capture');
  fs.mkdirSync(outDir, {recursive: true});
  const browser = await launchBrowser({width: 1600, height: 900, scale: 2.4, headless: true});
  try {
    const finalUrl = await navigate(browser.page, url);
    const pageFile = path.join(outDir, 'page.png');
    const fullFile = path.join(outDir, 'full.png');
    fs.writeFileSync(pageFile, await screenshot(browser.page));
    fs.writeFileSync(fullFile, await screenshot(browser.page, {fullPage: true}));
    const logo = await logoSaver(browser.page, outDir, finalUrl);
    const info = await browser.page.evaluate(`(${collectPageInfo.toString()})()`);
    const brand = analyseBrand({url: finalUrl, info, rgb: pngToRgb(pageFile), logo});
    fs.writeFileSync(path.join(outDir, 'brand.json'), JSON.stringify(brand, null, 2) + '\n');
    return {outDir, brand, logo, pageSize: pngSize(pageFile), fullSize: pngSize(fullFile)};
  } finally {
    await browser.close();
  }
};
