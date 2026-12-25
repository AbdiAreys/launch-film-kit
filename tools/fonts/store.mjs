// Where a film's fonts come from and where they are kept. A font is one or more .woff2 files of a pinned version of a
// Fontsource package. They are downloaded once, checked, and copied into public/<film>/fonts with their licence; after
// that nothing needs the network.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, readJson} from '../cli/lib.mjs';
import {readFont} from './woff2.mjs';

export const STARTER = path.join(ROOT, 'assets', 'fonts', 'starter');
const CACHE = path.join(ROOT, 'out', 'fonts', 'files');
const HOSTS = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'];

export const catalog = () => readJson(path.join(ROOT, 'assets', 'fonts', 'catalog.json'));
export const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const nameOf = (file) => file.split('/').pop();

/** One file of a package: from the starter set, else from this machine's cache, else downloaded (a second host is tried
 * when the first one fails). `want` is the checksum it must have. */
export const packageFile = async ({pkg, version, file, want}) => {
  const starter = file === 'LICENSE' ? `${pkg.split('/').pop()}-LICENSE.txt` : nameOf(file);
  const local = [path.join(STARTER, starter), path.join(CACHE, `${pkg.replace('/', '-')}@${version}`, nameOf(file))];
  for (const p of local) {
    if (!fs.existsSync(p)) continue;
    const buf = fs.readFileSync(p);
    if (!want || sha(buf) === want) return buf;
  }
  const why = [];
  for (const host of HOSTS) {
    try {
      const r = await fetch(`${host}${pkg}@${version}/${file}`, {signal: AbortSignal.timeout(30000)});
      if (!r.ok) {
        why.push(`${new URL(host).host} answered ${r.status}`);
        continue;
      }
      const buf = Buffer.from(await r.arrayBuffer());
      if (want && sha(buf) !== want) throw new Error(`${file} of ${pkg} ${version} is not the file this film was made with (its checksum is different).`);
      fs.mkdirSync(path.dirname(local[1]), {recursive: true});
      fs.writeFileSync(local[1], buf);
      return buf;
    } catch (e) {
      if (/checksum/.test(e.message)) throw e;
      why.push(`${new URL(host).host}: ${e.cause?.code ?? e.message}`);
    }
  }
  throw new Error(`Could not download ${file} of ${pkg} ${version} (${why.join('; ')}).`);
};

/** A family by its id: from the catalogue, or anything else Fontsource has (about 2,300 free families). */
export const findFamily = async (id) => {
  const hit = catalog().families.find((f) => f.id === id);
  if (hit) return hit;
  let r;
  try {
    r = await fetch(`https://api.fontsource.org/v1/fonts/${encodeURIComponent(id)}`, {signal: AbortSignal.timeout(20000)});
  } catch {
    throw new Error(`"${id}" is not in assets/fonts/catalog.json and the network did not answer, so it could not be looked up.`);
  }
  if (!r.ok) throw new Error(`There is no free family called "${id}". Use the id in its address on fontsource.org (for example young-serif), or a .woff2 file of your own.`);
  const f = await r.json();
  const pkg = `${f.variable ? '@fontsource-variable' : '@fontsource'}/${id}`;
  const {version} = await (await fetch(`https://data.jsdelivr.com/v1/packages/npm/${pkg}/resolved?specifier=latest`)).json();
  const {files} = await (await fetch(`https://data.jsdelivr.com/v1/packages/npm/${pkg}@${version}?structure=flat`)).json();
  const has = (n) => files.some((x) => x.name === `/files/${n}.woff2`);
  const axis = f.variable ? ['opsz', 'wght', 'standard', 'full'].find((a) => has(`${id}-latin-${a}-normal`)) : undefined;
  if (f.variable && !axis) throw new Error(`${f.family} has no Latin letters in the packages this kit can read.`);
  return {
    id,
    family: f.family,
    kind: f.category,
    package: pkg,
    version,
    ...(axis ? {axis} : {weights: f.weights.filter((w) => has(`${id}-latin-${w}-normal`))}),
    ...(has(`${id}-latin-${axis ?? f.weights[0]}-italic`) ? {italic: true} : {}),
    license: f.license,
  };
};

/** "young-serif", "overpass:400,600" or "literata:500,500i": a family and the weights wanted, i for italic. */
export const parseChoice = (text) => {
  const m = /^([a-z0-9-]+)(?::([0-9i,]+))?$/.exec(text);
  if (!m) throw new Error(`"${text}" is not a font choice. Write the family and, if you like, its weights: overpass:400,600 (add i for italic: 400i).`);
  const weights = (m[2] ?? '').split(',').filter(Boolean).map((w) => ({weight: parseInt(w, 10), italic: w.endsWith('i')}));
  return {id: m[1], weights};
};

/** Gets the files for a choice. Returns {font, files: [{name, buf}]}: `font` is what goes into fonts.json. */
export const getFont = async ({id, weights}) => {
  const f = await findFamily(id);
  const italic = weights.some((w) => w.italic);
  if (italic && !f.italic) throw new Error(`${f.family} has no italic. Browsers fake one by slanting the letters; pick another family for that.`);
  let want;
  if (f.axis) {
    want = [{part: f.axis, style: 'normal'}, ...(italic ? [{part: f.axis, style: 'italic'}] : [])];
  } else {
    const list = weights.length ? weights : [{weight: f.weights.includes(400) ? 400 : f.weights[0]}];
    for (const w of list) if (!f.weights.includes(w.weight)) throw new Error(`${f.family} has no ${w.weight}. It has ${f.weights.join(', ')}.`);
    want = list.map((w) => ({part: w.weight, style: w.italic ? 'italic' : 'normal'}));
  }
  const got = await Promise.all(
    want.map(async ({part, style}) => {
      const name = `${id}-latin-${part}-${style}.woff2`;
      return {name, style, part, buf: await packageFile({pkg: f.package, version: f.version, file: `files/${name}`})};
    }),
  );
  const facts = readFont(got[0].buf);
  const range = facts.axes.wght;
  for (const w of weights) if (range && (w.weight < range[0] || w.weight > range[1])) throw new Error(`${f.family} has no ${w.weight}. It goes from ${range[0]} to ${range[1]}.`);
  const font = {
    family: f.family,
    kind: f.kind,
    id,
    package: f.package,
    version: f.version,
    license: f.license,
    ascent: facts.ascent,
    descent: facts.descent,
    files: got.map((g) => ({file: g.name, style: g.style, weight: f.axis ? (range ? range.join(' ') : '400') : String(g.part), sha256: sha(g.buf)})),
  };
  const licence = await packageFile({pkg: f.package, version: f.version, file: 'LICENSE'});
  return {font, files: [...got.map(({name, buf}) => ({name, buf})), {name: `${id}-LICENSE.txt`, buf: licence}]};
};

/** .woff2 files the owner has a licence for, one for each weight. They are never downloaded again, so they have no package. The weight is
 * what the file calls itself. */
export const ownFont = ({files, family}) => {
  const got = files.map((file) => {
    const buf = fs.readFileSync(file);
    const facts = readFont(buf);
    return {name: path.basename(file).toLowerCase().replace(/[^a-z0-9.]+/g, '-'), buf, facts, style: facts.italic ? 'italic' : 'normal', weight: facts.axes.wght ? facts.axes.wght.join(' ') : String(facts.weight ?? 400)};
  });
  const twice = got.find((a, i) => got.some((b, k) => k < i && b.weight === a.weight && b.style === a.style));
  if (twice) throw new Error(`Two of these files call themselves weight ${twice.weight}. Give the second one a name of its own.`);
  return {
    font: {
      family,
      kind: 'own',
      license: 'your own licence',
      ascent: got[0].facts.ascent,
      descent: got[0].facts.descent,
      files: got.map(({name, buf, style, weight}) => ({file: name, style, weight, sha256: sha(buf)})),
    },
    files: got.map(({name, buf}) => ({name, buf})),
  };
};

export const filmFontsFile = (film, root = ROOT) => path.join(root, 'films', film, 'fonts.json');
export const filmFontsDir = (film, root = ROOT) => path.join(root, 'public', film, 'fonts');
export const readFilmFonts = (film, root = ROOT) => (fs.existsSync(filmFontsFile(film, root)) ? readJson(filmFontsFile(film, root)) : null);
