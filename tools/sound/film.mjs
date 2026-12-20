// What every sound tool needs to know about a film, read from its timing.ts. Not a command.
import {existsSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
/** A path the way a person would type it from the repo root. */
export const rel = (p) => relative(REPO, p).replaceAll('\\', '/');
export const die = (msg) => {
  console.error(msg);
  process.exit(1);
};

/** The folders of one film. Generated things live in out/ (never in git), the delivered mix in public/. */
export const paths = (film) => ({
  film: join(REPO, 'films', film),
  sound: join(REPO, 'films', film, 'sound'),
  out: join(REPO, 'out', film),
  work: join(REPO, 'out', film, 'sound'),
  takes: join(REPO, 'out', film, 'sound', 'takes'),
  public: join(REPO, 'public', film, 'audio'),
});

/** The film's grid and events, checked. Stops with the list of problems when the timing does not hold together. */
export const loadFilm = async (film) => {
  if (!film || film.startsWith('-')) die('Say which film: the name of a folder in films/');
  const file = join(paths(film).film, 'timing.ts');
  if (!existsSync(file)) die(`No ${rel(file)}. A film's timing lives there; films/hourfold/timing.ts shows the shape.`);
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major < 22 || (major === 22 && minor < 18)) die(`The sound tools read timing.ts directly, which needs Node 22.18 or newer (this is ${process.version}).`);
  const {TIMING} = await import(pathToFileURL(file).href);
  if (!TIMING) die(`${rel(file)} does not export TIMING`);
  const {FPS, filmEvents, timingProblems} = await import(pathToFileURL(join(REPO, 'src/engine/grid.ts')).href);
  const problems = timingProblems(TIMING);
  if (problems.length) die(`${rel(file)} has ${problems.length} problem(s):\n  ${problems.join('\n  ')}`);
  const g = TIMING.grid;
  return {
    film, fps: FPS, bpm: g.bpm, bars: g.bars, beat_frames: g.beat, bar_frames: g.bar, frames: g.total, seconds: g.total / FPS,
    shots: Object.fromEntries(Object.entries(TIMING.shots).map(([id, s]) => [id, [s.from, s.to]])),
    events: filmEvents(TIMING),
  };
};
