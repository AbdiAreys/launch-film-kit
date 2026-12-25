// Moving pictures anyone may use: the film library of the Internet Archive, NASA, Wikimedia Commons, and with a free key Pexels and
// Pixabay. Every result has the shape of a photo result, so the same contact sheet shows them, plus `video`: where the film is.
import {ask, q, shape, text, usable, web} from '../photos/open.mjs';

/** The Archive writes a licence as an address. Only no-rights-reserved and "with credit" pass; ShareAlike, NonCommercial and NoDerivatives do not. */
export const licenceOf = (url = '') => {
  if (/creativecommons\.org\/(publicdomain\/|licenses\/publicdomain)/i.test(url)) return /zero/i.test(url) ? 'CC0' : 'public domain';
  const by = /creativecommons\.org\/licenses\/by\/(\d\.\d)/i.exec(url);
  return by ? `CC BY ${by[1]}` : null;
};
const seconds = (s) => (typeof s === 'number' ? s : /^\d+(\.\d+)?$/.test(s ?? '') ? +s : String(s ?? '').split(':').reduce((a, b) => a * 60 + (parseFloat(b) || 0), 0));
const film = (p, video) => (p ? {...p, video} : null);

export const pick = {
  archive: (d) => {
    const license = licenceOf([].concat(d.licenseurl ?? [])[0]);
    if (!license || !d.identifier) return null;
    return film(shape({id: d.identifier, title: [[].concat(d.title ?? d.identifier)[0], String([].concat(d.date ?? [])[0] ?? '').slice(0, 4)].filter(Boolean).join(', '), who: [].concat(d.creator ?? [])[0] || 'Unknown maker', page: `https://archive.org/details/${d.identifier}`, small: `https://archive.org/services/img/${d.identifier}`, full: `https://archive.org/services/img/${d.identifier}`, source: 'Internet Archive', license}), {place: 'archive', id: d.identifier});
  },
  nasa: (i) => {
    const d = i.data?.[0] ?? {};
    const small = i.links?.find((l) => /~medium|~small|~thumb/.test(l.href))?.href ?? i.links?.[0]?.href;
    if (!small || /copyright|©|\(c\)|getty/i.test(`${d.description ?? ''} ${d.copyright ?? ''}`)) return null;
    return film(shape({id: d.nasa_id, title: d.title, who: d.photographer || d.secondary_creator || `NASA/${d.center}`, page: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`, small, full: small, source: 'NASA', license: 'public domain'}), {place: 'nasa', list: i.href});
  },
  commons: (p) => {
    const v = p.videoinfo?.[0];
    const m = v?.extmetadata ?? {};
    if (!v?.url || !usable(m.LicenseShortName?.value)) return null;
    return film(shape({id: p.pageid, title: p.title.replace(/^File:|\.\w+$/g, ''), who: text(m.Artist?.value).slice(0, 80), page: v.descriptionurl, small: v.thumburl ?? v.url, full: v.thumburl ?? v.url, width: v.width, height: v.height, source: 'Wikimedia Commons', license: m.LicenseShortName.value}), {place: 'commons', url: web(v.url), length: v.duration ?? 0});
  },
  pexels: (v) => {
    const best = biggest((v.video_files ?? []).filter((f) => f.file_type === 'video/mp4').map((f) => ({url: f.link, width: f.width, height: f.height})));
    return best ? film(shape({id: v.id, title: v.url.split('/').filter(Boolean).pop().replace(/-?\d+$/, '').replaceAll('-', ' '), who: v.user?.name, page: v.url, small: v.image, full: v.image, width: best.width, height: best.height, source: 'Pexels', license: 'Pexels licence'}), {place: 'pexels', url: best.url, length: v.duration}) : null;
  },
  pixabay: (v) => {
    const best = biggest(Object.values(v.videos ?? {}).filter((f) => f.url));
    return best ? film(shape({id: v.id, title: v.tags, who: v.user, page: v.pageURL, small: best.thumbnail, full: best.thumbnail, width: best.width, height: best.height, source: 'Pixabay', license: 'Pixabay content licence'}), {place: 'pixabay', url: best.url, length: v.duration}) : null;
  },
};

/** The largest file up to 1080 lines: more is slower to fetch and a film cuts it down again. */
export const biggest = (files) => {
  const list = files.filter((f) => f.url && f.height).sort((a, b) => a.height - b.height);
  return list.filter((f) => Math.min(f.width ?? f.height, f.height) <= 1080).at(-1) ?? list[0] ?? null;
};

/** The film to read out of an Archive item: the largest mp4, or whatever else is there. */
export const archiveFile = (meta, id) => {
  const films = (meta.files ?? []).filter((f) => /\.(mp4|m4v|mov|mpe?g|ogv|webm|avi|mkv)$/i.test(f.name)).map((f) => ({url: `https://archive.org/download/${id}/${f.name.split('/').map(encodeURIComponent).join('/')}`, width: +f.width || 0, height: +f.height || 1, length: seconds(f.length), mp4: /\.mp4$/i.test(f.name)}));
  return biggest(films.filter((f) => f.mp4)) ?? biggest(films);
};

/** Film collections somebody looks after. Anyone can upload to the Archive and call it free, and a search of all of it brings up propaganda and
 * other people's films. */
export const COLLECTIONS = ['prelinger', 'avgeeks', 'FedFlix', 'usgovfilms', 'universal_newsreels', 'nasa', 'silent_films'];
export const KEYS = {pexels: 'PEXELS_API_KEY', pixabay: 'PIXABAY_API_KEY'};
const read = {
  archive: async (query, n) => {
    // in the title or the subject first: a feature film that mentions the word once is no use
    const about = `(title:(${query})^6 OR subject:(${query})^4 OR description:(${query}))`;
    const d = await ask(`https://archive.org/advancedsearch.php?${q({q: `${about} AND mediatype:movies AND collection:(${COLLECTIONS.join(' OR ')}) AND (licenseurl:*publicdomain* OR licenseurl:*licenses\\/by\\/*) AND NOT access-restricted-item:true`, rows: n * 2, output: 'json'})}${['identifier', 'title', 'creator', 'date', 'licenseurl'].map((f) => `&fl[]=${f}`).join('')}`);
    return (d.response?.docs ?? []).map(pick.archive);
  },
  nasa: async (query, n) => (await ask(`https://images-api.nasa.gov/search?${q({q: query, media_type: 'video', page_size: n})}`)).collection.items.map(pick.nasa),
  commons: async (query, n) => {
    const d = await ask(`https://commons.wikimedia.org/w/api.php?${q({action: 'query', generator: 'search', gsrsearch: `filetype:video ${query}`, gsrnamespace: 6, gsrlimit: Math.min(50, n * 2), prop: 'videoinfo', viprop: 'url|size|extmetadata', viurlwidth: 640, format: 'json'})}`);
    if (d.error) throw new Error(`Wikimedia Commons: ${text(d.error.info)}`);
    return Object.values(d.query?.pages ?? {}).sort((a, b) => a.index - b.index).map(pick.commons);
  },
  pexels: async (query, n) => (await ask(`https://api.pexels.com/videos/search?${q({query, per_page: n})}`, {Authorization: process.env.PEXELS_API_KEY})).videos.map(pick.pexels),
  pixabay: async (query, n) => (await ask(`https://pixabay.com/api/videos/?${q({key: process.env.PIXABAY_API_KEY, q: query, per_page: Math.max(3, n), safesearch: 'true'})}`)).hits.map(pick.pixabay),
};
export const PLACES = Object.keys(read);
export const open = (env = process.env) => PLACES.filter((p) => !KEYS[p] || env[KEYS[p]]);
export const searchFootage = async (place, query, n) => (await read[place](query, n)).filter(Boolean).slice(0, n);

/** Where the film itself is, asked only when somebody wants it: {url, length in seconds or 0}. */
export const locate = async (v) => {
  if (v.url) return {url: v.url, length: v.length ?? 0};
  if (v.place === 'nasa') {
    const files = (await ask(web(v.list.replace(/^http:/, 'https:')))).map((u) => u.replace(/^http:/, 'https:'));
    const at = ['~large.mp4', '~orig.mp4', '~medium.mp4', '.mp4', '.mov'].map((e) => files.find((f) => f.toLowerCase().endsWith(e))).find(Boolean);
    return at ? {url: web(at), length: 0} : null;
  }
  return archiveFile(await ask(`https://archive.org/metadata/${v.id}`), v.id);
};
