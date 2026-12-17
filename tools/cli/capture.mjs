// npm run capture: look at a real product page, cut one element out of it, record a scripted interaction at an exact
// frame rate, or clean a screen recording. Only http, https and file URLs are opened, with a temporary browser profile.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, filmIds, pickFilm, rel} from './lib.mjs';
import {runClean} from '../capture/clean.mjs';
import {runLook} from '../capture/look.mjs';
import {runPiece} from '../capture/piece.mjs';
import {runPlay} from '../capture/play.mjs';

const USAGE = `
npm run capture -- <command> ...

  look <url> --film <id>                            open at 1600x900, device scale 2.4 (3840 wide stills), wait for
                                                    network idle and fonts; writes out/<id>/capture/page.png,
                                                    full.png, the logo if found, and brand.json (colours, fonts,
                                                    radii, title, h1, up to 12 headlines)
  piece <url> --film <id> --select "<css>" [--name card] [--scale 3]
                                                    one element on a transparent ground, 2.4 to 4 times scale, to
                                                    public/<id>/captures/<name>.png and captures.json
  play <script.json> --film <id> [--realtime]       record the script frame by frame using virtual time (or the
                                                    screencast API with --realtime) to
                                                    public/<id>/captures/<name>.mp4 and <name>.json
  clean <recording.mp4> --film <id> [--crop x,y,w,h] [--from s] [--to s] [--fps 60] [--name clip]
                                                    trim, crop and convert a screen recording to the same H.264
                                                    crf 12 yuv420p format, keyframe every 10 frames

Script steps: {"wait": 0.4}, {"move": "#q", "over": 0.5}, {"click": "#q"}, {"type": "text", "cps": 14},
{"key": "Enter"}, {"scroll": 600, "over": 0.8}, {"waitFor": ".result"}.
The pointer is not in the picture: its path, clicks and key times are written to <name>.json.
Only http, https and file URLs are opened. Use invented names, emails and numbers on screen; password fields and
payment forms are refused.
`;

const parse = () =>
  cli(USAGE, {
    film: {type: 'string'},
    select: {type: 'string'},
    name: {type: 'string'},
    scale: {type: 'string'},
    realtime: {type: 'boolean', default: false},
    crop: {type: 'string'},
    from: {type: 'string'},
    to: {type: 'string'},
    fps: {type: 'string'},
  });

const pickCaptureFilm = (named) => {
  if (named !== undefined) {
    if (!filmIds().includes(named)) die(`There is no film called "${named}" in films/.`);
    return named;
  }
  if (fs.existsSync(path.join(ROOT, 'films'))) {
    const ids = filmIds();
    if (ids.length === 1) return pickFilm([]).film;
  }
  return pickFilm([]).film;
};

const main = async () => {
  const {values: o, positionals} = parse();
  const [cmd, ...args] = positionals;
  if (!cmd) {
    console.log(USAGE.trim());
    process.exit(1);
  }
  const film = pickCaptureFilm(o.film);
  const reminder = 'Reminder: use invented names, emails, cards and numbers on anything that appears on screen.';
  if (cmd === 'look') {
    if (!args[0]) die('Say which page to look at: npm run capture -- look <url> --film <id>');
    const r = await runLook({url: args[0], film, root: ROOT});
    const b = r.brand;
    console.log(`Wrote ${rel(path.join(r.outDir, 'page.png'))} (${r.pageSize.width}x${r.pageSize.height}) and ${rel(path.join(r.outDir, 'full.png'))} (${r.fullSize.width}x${r.fullSize.height})`);
    if (r.logo) console.log(`Logo: ${rel(path.join(r.outDir, r.logo))}`);
    console.log(`Title: ${b.title || '(none)'}`);
    console.log(`H1: ${b.h1 || '(none)'}`);
    const pct = (share) => `${share < 0.01 ? (share * 100).toFixed(2) : (share * 100).toFixed(1)}%`;
    console.log(`Colours by painted area (share of pixels): ${b.colours.map((c) => `${c.hex} ${pct(c.share)} ${c.used.join('/')}`).join(', ')}`);
    console.log(`Fonts: ${b.fonts.map((f) => `${f.family} (${f.weights.join(',')}; ${f.sizes.join(',')})`).join(' | ') || '(none found)'}`);
    console.log(`Radii: ${b.borderRadii.map((x) => `${x.value} x${x.count}`).join(', ') || '(none)'}`);
    console.log('These are what the site uses today, not what the film must use.');
    console.log(reminder);
  } else if (cmd === 'piece') {
    if (!args[0]) die('Say which page to capture from: npm run capture -- piece <url> --film <id> --select "<css>"');
    const r = await runPiece({url: args[0], film, selector: o.select, name: o.name, scale: o.scale, root: ROOT});
    console.log(`Wrote ${rel(r.outFile)} (${r.width}x${r.height}) and added "${r.name}" to captures.json`);
    console.log(reminder);
  } else if (cmd === 'play') {
    if (!args[0]) die('Say which script to play: npm run capture -- play <script.json> --film <id>');
    const r = await runPlay({scriptPath: path.resolve(args[0]), film, root: ROOT, realtime: o.realtime});
    console.log(`Wrote ${rel(r.mp4File)} (${r.video.width}x${r.video.height}, ${r.video.frames} frames at ${r.video.fps} fps) and ${rel(r.jsonFile)}`);
    console.log(`Added "${r.timeline.name}" to captures.json`);
    console.log(reminder);
  } else if (cmd === 'clean') {
    if (!args[0]) die('Say which recording to clean: npm run capture -- clean <recording.mp4> --film <id>');
    const r = runClean({input: args[0], film, name: o.name, from: o.from, to: o.to, fps: o.fps, crop: o.crop, root: ROOT});
    console.log(`Wrote ${rel(r.outFile)} (${r.video.width}x${r.video.height}, ${r.video.frames} frames at ${r.video.fps} fps)`);
    console.log(`Added "${r.name}" to captures.json`);
    console.log(reminder);
  } else {
    die(`Unknown command "${cmd}". Run: npm run capture -- --help`);
  }
};

main().catch((e) => die(e?.message ? String(e.message).split('\n')[0] : 'Capture failed.'));
