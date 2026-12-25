// npm run icons: small drawings from the open icon sets, with their licences.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, filmForAssets, readJson, rel} from './lib.mjs';
import {parts, search} from '../icons.mjs';

const {values: o, positionals} = cli(
  `
npm run icons -- search <query...>                 open icon sets, about 200 of them (Iconify). No key
npm run icons -- get <set:icon> <name> --film <film>

An icon is a shape to begin from, never decoration: the bell that rings, the pin the route ends at, the line that opens into the thing it stands for.
Take one set for a whole film, or their lines and corners disagree. The product's own icons come first.
get writes public/<film>/icons/<name>.svg and adds its path to films/<film>/icons.json ({box, paths, stroke}), so that a shot can draw it, bend it or
turn it into another outline (docs/parts.md). A stroked icon has a line and no outline: draw it with that stroke. The maker and the licence go to films/<film>/credits.md.
The marks of companies are left out: take those from the company's own page, and show one only when it is true.
`,
  {film: {type: 'string'}},
);
const [cmd, ...args] = positionals;
if (cmd === 'search' && args.length) {
  const found = await search(args.join(' ')).catch((e) => die(`${e.message}. Try again later.`));
  if (!found.length) die('Nothing open under that word. Try the name of the thing itself.');
  for (const r of found) console.log(`${r.icon.padEnd(36)} ${r.set}, ${r.license}`);
  console.log(`Look at one: https://icon-sets.iconify.design/${found[0].icon.replace(':', '/')}/\nTake it: npm run icons -- get ${found[0].icon} <name> --film <film>`);
} else if (cmd === 'get' && args.length === 2) {
  const film = filmForAssets(o.film ?? die('Say which film: --film <film>'));
  const [icon, name] = args;
  if (!/^[a-z0-9-]+:[a-z0-9-]+$/.test(icon) || !/^[a-z][a-z0-9-]*$/.test(name)) die('An icon is written set:icon, for example tabler:bell, and its name in small letters.');
  const known = (await search(icon.split(':')[1], 200).catch((e) => die(e.message))).find((r) => r.icon === icon) ?? die(`${icon} is not in a set that only asks for a credit.`);
  const r = await fetch(`https://api.iconify.design/${icon.replace(':', '/')}.svg`, {headers: {'User-Agent': 'launch-film-kit/1.0'}});
  if (!r.ok) die(`Iconify answered ${r.status}.`);
  const svg = await r.text();
  const file = path.join(ROOT, 'public', film, 'icons', `${name}.svg`);
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, svg);
  const list = path.join(ROOT, 'films', film, 'icons.json');
  fs.writeFileSync(list, `${JSON.stringify({...(fs.existsSync(list) ? readJson(list) : {}), [name]: {...parts(svg), from: icon}}, null, 1)}\n`);
  const credits = path.join(ROOT, 'films', film, 'credits.md');
  const line = `- Icon ${name}: ${icon} from [${known.set}](${known.page}), ${known.who}, ${known.license}`;
  const old = fs.existsSync(credits) ? fs.readFileSync(credits, 'utf8') : `# Credits: ${film}\n`;
  if (!old.includes(line)) fs.writeFileSync(credits, `${old.trimEnd()}\n${old.includes('\n- ') ? '' : '\n'}${line}\n`);
  console.log(`${rel(file)}, films/${film}/icons.json and a line in films/${film}/credits.md (${known.license}).`);
} else die('npm run icons -- search <query...>, or get <set:icon> <name> --film <film>');
