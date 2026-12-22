// What every sound tool needs to know about a film, read from its timing.ts. Not a command.
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {ROOT as REPO, die, rel} from '../cli/lib.mjs';

export {REPO, die, rel};

/** With --help, prints the comment at the top of the script and stops: that is where these tools write their usage.
 * Call it with import.meta.url before anything else. */
export const helpFor = (url) => {
  if (!process.argv.slice(2).some((a) => a === '--help' || a === '-h')) return;
  const lines = readFileSync(fileURLToPath(url), 'utf8').split(/\r?\n/);
  console.log(lines.slice(0, lines.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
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
