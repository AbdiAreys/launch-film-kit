// npm run sounds -- search|get ...: recorded sounds and music a film may use, from Openverse, with their licence written down.
import fs from 'node:fs';
import path from 'node:path';
import {ask, q, usable} from '../photos/open.mjs';
import {ROOT, cli, die, filmForAssets, readJson, rel} from './lib.mjs';

const {values: o, positionals} = cli(
  `
npm run sounds -- <command> ...

  search <slug> <query...> [--music]       recordings that ask for nothing more than a credit (Openverse, mostly Freesound). No key,
                                           about 10 searches a day, shared with \`photos -- web\`.
                                           --music looks for music instead of single sounds
  get <slug> <index> <name> --film <film>  into films/<film>/sound/found/<name>.mp3, with the maker and the licence beside it

A sound: \`get\` also puts it where the mixer looks, as take 1 of <name>. Name it in cues.json, and in sfx.json write
"sounds": {"<name>": {"pick": [1]}}. Music: npm run sound -- <film> --score track:films/<film>/sound/found/<name>.mp3 (docs/07-sound.md).
What you get is the public copy, an mp3. For the original file open the page it names. Listen to it before you use it.
`,
  {music: {type: 'boolean'}, film: {type: 'string'}},
);
const [cmd, slug, ...rest] = positionals;
if (!['search', 'get'].includes(cmd) || !/^[\w-]+$/.test(slug ?? '')) die('Say what to do: npm run sounds -- search <slug> <query...>');
const RAW = path.join(process.env.LF_RAW_DIR || path.join(ROOT, 'photos', 'raw'));
const file = path.join(RAW, `sounds_${slug}.json`);

if (cmd === 'search') {
  if (!rest.length) die('Say what to search for: sounds search <slug> <query...>');
  const d = await ask(`https://api.openverse.org/v1/audio/?${q({q: rest.join(' '), license: 'cc0,pdm,by', page_size: 20, ...(o.music ? {categories: 'music'} : {})})}`).catch((e) => die(/429/.test(e.message) ? 'Openverse allows about 10 searches a day without an account, sounds and pictures together, and today\'s are used. Search freesound.org by hand and keep to CC0 or Attribution.' : `${e.message}. Try again later.`));
  const old = fs.existsSync(file) ? readJson(file) : [];
  const fresh = d.results.filter((r) => usable(r.license) && r.url && !old.some((x) => x.id === r.id));
  const all = [...old, ...fresh.map((r) => ({id: r.id, title: r.title, who: r.creator ?? 'Unknown maker', page: r.foreign_landing_url, source: r.source ?? r.provider, license: /^(cc0|pdm)$/.test(r.license) ? r.license.toUpperCase() : `CC BY ${r.license_version ?? ''}`.trim(), url: r.url, seconds: r.duration ? Math.round(r.duration / 100) / 10 : null}))];
  fs.mkdirSync(RAW, {recursive: true});
  fs.writeFileSync(file, JSON.stringify(all, null, 1));
  all.forEach((s, i) => console.log(`${String(i).padStart(2)} ${s.seconds ?? '?'} s | ${s.license} | ${s.who} | ${s.title} | ${s.page}`));
  console.log(all.length ? `Take one: npm run sounds -- get ${slug} <index> <name> --film <film>` : 'Nothing found. Try one plain word.');
} else {
  const [index, name] = rest;
  if (!name || !/^[\w-]+$/.test(name)) die('sounds get <slug> <index> <name> --film <film>');
  if (!fs.existsSync(file)) die(`There is no search called ${slug}. Run: npm run sounds -- search ${slug} <query...>`);
  const s = readJson(file)[Number(index)] ?? die(`The search ${slug} has no result ${index}.`);
  const film = filmForAssets(o.film);
  const r = await fetch(s.url, {headers: {'User-Agent': 'launch-film-kit/1.0'}, signal: AbortSignal.timeout(120_000)}).catch((e) => die(`Could not fetch it: ${e.message}`));
  if (!r.ok) die(`${new URL(s.url).host} answered ${r.status}. Open ${s.page} and download it by hand.`);
  const ext = /\.(wav|flac|ogg|mp3)(\?|$)/i.exec(s.url)?.[1].toLowerCase() ?? 'mp3';
  const dir = path.join(ROOT, 'films', film, 'sound', 'found');
  const to = path.join(dir, `${name}.${ext}`);
  if (fs.existsSync(to)) die(`${rel(to)} is already there. Choose another name.`);
  fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(to, Buffer.from(await r.arrayBuffer()));
  const credits = path.join(dir, 'credits.json');
  const old = fs.existsSync(credits) ? readJson(credits).sounds : {};
  fs.writeFileSync(credits, `${JSON.stringify({note: 'Written by npm run sounds -- get.', sounds: {...old, [name]: {who: s.who, title: s.title, page: s.page, source: s.source, license: s.license}}}, null, 2)}\n`);
  if (['wav', 'mp3', 'flac'].includes(ext)) {
    const takes = path.join(ROOT, 'out', film, 'sound', 'takes', 'sfx');
    fs.mkdirSync(takes, {recursive: true});
    fs.copyFileSync(to, path.join(takes, `${name}-1.${ext}`));
  }
  console.log(`${rel(to)}: ${s.license}, by ${s.who}. Listen to it, then npm run photos -- credits ${film}`);
}
