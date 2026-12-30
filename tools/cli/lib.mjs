// What every command shares: the repo root, plain-English failures, film lookup, running programs without a shell, and
// finding Blender. Nothing here costs money or touches the network.
import './guard.mjs';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/') || '.';

/** An expected problem: one or two plain sentences, no stack trace. */
export const die = (msg, code = 1) => {
  console.error(msg);
  process.exit(code);
};

/** Parses a command's arguments. `--help` prints the usage and stops; a wrong flag says so and points at --help. */
export const cli = (usage, options = {}, argv = process.argv.slice(2)) => {
  try {
    const r = parseArgs({args: argv, allowPositionals: true, options: {help: {type: 'boolean', short: 'h'}, ...options}});
    if (r.values.help) {
      console.log(usage.trim());
      process.exit(0);
    }
    return r;
  } catch (e) {
    return die(`${e.message.split(/\.\s|\n/)[0]}. Run it with --help to see what it takes.`);
  }
};

// ---- films

export const filmIds = (root = ROOT) => {
  const dir = path.join(root, 'films');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, {withFileTypes: true}).filter((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'index.ts'))).map((e) => e.name).sort();
};

/** The film a command is about. `named` is the first argument if there is one. Returns {film, rest}: `rest` is whatever
 * followed, so `3d object` (one film in films/) and `3d my-film object` both work. */
export const pickFilm = (args, root = ROOT) => {
  const ids = filmIds(root);
  if (!ids.length) return die('There is no film in films/ yet. Make one with: npm run new -- <name>');
  if (args[0] && ids.includes(args[0])) return {film: args[0], rest: args.slice(1)};
  if (ids.length === 1) return {film: ids[0], rest: args};
  return die(`There are several films (${ids.join(', ')}). Say which one: put its name first.`);
};

/** The film whose photos or fonts a command is about. A film still in its direction stage has a folder and no index.ts yet,
 * and its sketches need real photos and type. */
export const filmForAssets = (name, root = ROOT) => {
  if (!name) return pickFilm([], root).film;
  if (filmIds(root).includes(name)) return name;
  if (/^[\w-]+$/.test(name) && fs.existsSync(path.join(root, 'films', name, 'direction'))) return name;
  return die(`There is no film called "${name}" in films/. There is: ${filmIds(root).join(', ') || 'none'}.`);
};

/** Newest render of a film in out/<film>/: what demo, render or master wrote last. */
export const renderFor = (film, root = ROOT) => {
  const dir = path.join(root, 'out', film);
  const names = ['demo.mp4', `${film}-1080p.mp4`, `${film}-preview.mp4`, 'preview.mp4', `${film}-master.mp4`, 'master.mp4'];
  const files = names.map((n) => path.join(dir, n)).filter((p) => fs.existsSync(p));
  if (!files.length) return null;
  files.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return files[0];
};

/** What a measuring command looks at: a film's newest render, or any video file. Returns {name, film, file}; `film` is
 * null for a file. With no argument it is the one film in films/. */
export const videoTarget = (arg, root = ROOT) => {
  if (arg === undefined || filmIds(root).includes(arg)) {
    const film = arg ?? pickFilm([], root).film;
    const file = renderFor(film, root) ?? die(`There is no render of ${film} in out/${film}/ yet. Run: npm run demo -- ${film}`);
    return {name: film, film, file};
  }
  const file = path.resolve(arg);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return die(`"${arg}" is neither a film nor a video file. Films: ${filmIds(root).join(', ') || 'none yet'}.`);
  const name = path.basename(file, path.extname(file)).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '') || 'video';
  return {name, film: null, file};
};

export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));

/** A film's TIMING, read from timing.ts. The helpers in src/engine/grid.ts come with it. */
export const loadTiming = async (film, root = ROOT) => {
  const file = path.join(root, 'films', film, 'timing.ts');
  if (!fs.existsSync(file)) return die(`films/${film}/timing.ts is missing. A film's timing lives there; see films/hourfold/timing.ts.`);
  const grid = await import(pathToFileURL(path.join(ROOT, 'src', 'engine', 'grid.ts')).href);
  const {TIMING} = await import(pathToFileURL(file).href);
  if (!TIMING) return die(`films/${film}/timing.ts does not export TIMING.`);
  return {TIMING, ...grid};
};

// ---- programs

const exts = process.platform === 'win32' ? (process.env.PATHEXT || '.EXE;.CMD').split(';').map((e) => e.toLowerCase()) : [''];

/** The full path of a program on PATH, or null. */
export const which = (name) => {
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    for (const ext of ['', ...exts]) {
      const p = path.join(dir, name + ext);
      try {
        if (fs.statSync(p).isFile()) return p;
      } catch {
        // not here
      }
    }
  }
  return null;
};

/** Runs a program with an argument list (never a shell string) and returns {ok, status, out, err}. */
export const capture = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, {encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true, ...opts});
  return {ok: !r.error && r.status === 0, status: r.status, out: r.stdout ?? '', err: r.stderr ?? '', error: r.error};
};

/** Runs a program with its output going straight to the terminal. Stops with a plain sentence when it is not installed. */
export const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, {stdio: 'inherit', windowsHide: true, ...opts});
  if (r.error?.code === 'ENOENT') return die(`${path.basename(cmd)} is not installed or not on your PATH.`);
  if (r.error) return die(`Could not run ${path.basename(cmd)}: ${r.error.message}`);
  return r.status ?? 1;
};

/** Runs another script of this repo with Node and passes its exit code on. */
export const forward = (script, args) => {
  const file = path.join(ROOT, script);
  if (!fs.existsSync(file)) return die(`${script} does not exist.`);
  process.exit(run(process.execPath, [file, ...args], {cwd: ROOT}));
};

/** The Remotion CLI entry, so the studio starts with this repo's own copy and no shell. */
export const remotionCli = () => path.join(ROOT, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');

/** Node looks for packages in every folder above too, so a git worktree inside the repo uses the ones of the repo. */
export const depsInstalled = (from = ROOT) => {
  for (let d = path.resolve(from); ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, 'node_modules', '@remotion', 'renderer', 'package.json'))) return true;
    if (d === path.dirname(d)) return false;
  }
};
export const needDeps = () => {
  if (!depsInstalled()) die('The packages are not installed. Run: npm ci');
};

// ---- Blender

const blenderVersion = (exe) => {
  const r = capture(exe, ['--version'], {timeout: 30000});
  const m = r.out.match(/Blender (\d+)\.(\d+)(?:\.(\d+))?/);
  return m ? {major: +m[1], minor: +m[2], text: `${m[1]}.${m[2]}${m[3] ? '.' + m[3] : ''}`} : null;
};

/** Where Blender usually lives, on the three systems. Newest folder first. */
export const blenderCandidates = (env = process.env, platform = process.platform, home = os.homedir()) => {
  const out = [];
  if (env.BLENDER) out.push(env.BLENDER);
  const onPath = which('blender');
  if (onPath) out.push(onPath);
  const folders = (dir) => {
    try {
      return fs.readdirSync(dir).sort().reverse().map((n) => path.join(dir, n));
    } catch {
      return [];
    }
  };
  if (platform === 'win32') {
    for (const base of [env.ProgramFiles || 'C:\\Program Files', env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)']) {
      for (const d of folders(path.join(base, 'Blender Foundation'))) out.push(path.join(d, 'blender.exe'));
    }
    for (const d of folders(path.join(home, 'AppData', 'Local', 'Programs', 'Blender Foundation'))) out.push(path.join(d, 'blender.exe'));
  } else if (platform === 'darwin') {
    out.push('/Applications/Blender.app/Contents/MacOS/Blender', path.join(home, 'Applications', 'Blender.app', 'Contents', 'MacOS', 'Blender'));
  } else {
    out.push('/usr/bin/blender', '/usr/local/bin/blender', '/snap/bin/blender', ...folders(home).filter((p) => /blender/i.test(path.basename(p))).map((p) => path.join(p, 'blender')));
  }
  return out;
};

/** {exe, version} for the first Blender that starts, or null. `version` is null when it ran but said nothing readable. */
export const findBlender = () => {
  for (const exe of blenderCandidates()) {
    if (!fs.existsSync(exe)) continue;
    const version = blenderVersion(exe);
    if (version) return {exe, version};
  }
  return null;
};

export const BLENDER_MIN = [4, 2];
export const blenderOk = (v) => v.major > BLENDER_MIN[0] || (v.major === BLENDER_MIN[0] && v.minor >= BLENDER_MIN[1]);

// ---- small things

export const fmtSeconds = (s) => (s >= 90 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${s.toFixed(1)} s`);
export const mb = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;
export const stamp = () => new Date().toTimeString().slice(0, 8);

/** How Chrome draws. Anything drawn with WebGL needs it, and headless Chrome gives it only when asked: `angle` uses
 * the graphics card. On a machine without one `angle` still draws everything else, and a film with WebGL in it needs
 * LAUNCH_GL=swangle, which takes two to three times as long for every frame. On Linux with an NVIDIA card and no screen (Google Colab)
 * set LAUNCH_GL=angle-egl. */
const CHROMIUM = {gl: process.env.LAUNCH_GL || 'angle'};

/** Whether Remotion's own browser has been downloaded. */
export const ownBrowser = () => {
  const dir = path.join(ROOT, 'node_modules', '.remotion', 'chrome-headless-shell');
  return fs.existsSync(dir) && fs.readdirSync(dir).some((v) => fs.existsSync(path.join(dir, v, 'VERSION')));
};

/** What every render passes to Remotion: how to draw, and which browser. Remotion's own when it is there; else a Chrome this
 * machine already has, for a network that does not let Remotion's through; else nothing, and Remotion downloads its own. */
export const browserOptions = () => {
  const chrome = ownBrowser() ? null : [process.env.CHROME_PATH, which('google-chrome'), which('chromium')].find((p) => p && fs.existsSync(p));
  return {chromiumOptions: CHROMIUM, ...(chrome ? {browserExecutable: chrome, chromeMode: 'chrome-for-testing'} : {})};
};

/** How long one frame may take. Remotion gives up after 30 s, which a heavy frame on a busy machine can pass. */
export const FRAME_TIMEOUT = 180_000;
