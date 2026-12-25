// A photograph that goes all the way round one spot, and flat pictures cut out of it: the same place from the front, from inside, from the garden,
// in one light. That is what a film needs that stays in one place, and what single photographs from a library never give.
import fs from 'node:fs';
import path from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {ask} from './open.mjs';

const UA = {'User-Agent': 'launch-film-kit/1.0'};
export const VIEW = [2560, 1440];

/** How high the view is when it is `wide` degrees across. */
export const high = (wide, w = VIEW[0], h = VIEW[1]) => (2 * Math.atan(Math.tan((wide * Math.PI) / 360) * (h / w)) * 180) / Math.PI;
const flat = ({yaw, pitch, wide}, w, h) => `v360=e:flat:h_fov=${wide}:v_fov=${high(wide, w, h).toFixed(3)}:yaw=${yaw}:pitch=${pitch}:w=${w}:h=${h}:interp=lanczos`;
export const viewArgs = (file, view) => ['-i', file, '-frames:v', '1', '-vf', flat(view, ...VIEW), '-q:v', '2'];
/** Twelve views on one sheet, 30 degrees apart, each 60 wide, so that nothing falls between two. */
export const lookRound = (file) => ['-i', file, '-frames:v', '1', '-filter_complex', `[0]scale=4096:-1,split=12${Array.from({length: 12}, (_, i) => `[a${i}]`).join('')};${Array.from({length: 12}, (_, i) => `[a${i}]${flat({yaw: i * 30 - 180, pitch: 0, wide: 60}, 480, 270)}[b${i}]`).join(';')};${Array.from({length: 12}, (_, i) => `[b${i}]`).join('')}xstack=inputs=12:layout=${Array.from({length: 12}, (_, i) => `${(i % 4) * 484}_${Math.floor(i / 4) * 274}`).join('|')}`, '-q:v', '3'];

/** The whole picture of a place, fetched once into photos/raw, and who made it. */
export const panorama = async ({raw, id}) => {
  if (!/^[a-z0-9_]+$/.test(id ?? '')) throw new Error('Name a place as npm run photos -- place shows it, for example glasshouse_interior.');
  const file = path.join(raw, `place_${id}.jpg`);
  const side = path.join(raw, `place_${id}.json`);
  if (!fs.existsSync(file) || !fs.existsSync(side)) {
    const info = await ask(`https://api.polyhaven.com/info/${id}`).catch(() => {
      throw new Error(`Poly Haven has no place called ${id}. Search: npm run photos -- place <slug> <words>`);
    });
    const {tonemapped} = await ask(`https://api.polyhaven.com/files/${id}`);
    if (!tonemapped?.url) throw new Error(`${id} has no finished photograph, only data for 3D. Take another place.`);
    const r = await fetch(tonemapped.url, {headers: UA, signal: AbortSignal.timeout(300_000)});
    if (!r.ok) throw new Error(`Poly Haven answered ${r.status}`);
    await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(`${file}.part`));
    fs.renameSync(`${file}.part`, file);
    fs.writeFileSync(side, JSON.stringify({id, source: 'Poly Haven', license: 'CC0', photographer: Object.keys(info.authors ?? {}).join(' and ') || 'Poly Haven', photographer_url: 'https://polyhaven.com', photo_url: `https://polyhaven.com/a/${id}`}, null, 1));
  }
  return {id, file, credit: JSON.parse(fs.readFileSync(side, 'utf8'))};
};
