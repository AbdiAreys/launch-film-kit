// The one door to the ElevenLabs API. Not a command.
// - The key comes from ELEVENLABS_API_KEY in the environment and nowhere else. It is never printed or written down.
// - Nothing is spent without --yes. Every paid command prints what it will ask for and what that should cost first.
// - The account's credit counter is read before and after. A paid step that charged nothing did not run, and says so.
import {die} from './film.mjs';

const API = 'https://api.elevenlabs.io';

/** Flags after the positional arguments: {takes: '3', yes: true}. Unknown flags stop the run: a typo must not cost money. */
export const flags = (argv, known) => {
  const out = {_: []};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) {
      out._.push(argv[i]);
      continue;
    }
    const name = argv[i].slice(2);
    if (!(name in known)) die(`Unknown option --${name}. There are: ${Object.keys(known).map((k) => `--${k}`).join(', ')}`);
    if (known[name] === Boolean) out[name] = true;
    else {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) die(`--${name} needs a value`);
      out[name] = known[name] === Number ? Number(v) : v;
      if (known[name] === Number && !Number.isFinite(out[name])) die(`--${name} needs a number, not ${v}`);
    }
  }
  return out;
};

const key = () =>
  process.env.ELEVENLABS_API_KEY ||
  die('ELEVENLABS_API_KEY is not set. Set it in your shell (never in a file in this repo), or make the sound without a key:\n  npm run sound -- <film> --score samples');

/** One request. Returns {bytes, json, headers}; stops on any error with the API's own words. */
export const call = async (path, {json, form, query = {}} = {}) => {
  const url = new URL(path, API);
  for (const [k, v] of Object.entries(query)) if (v != null) url.searchParams.set(k, v);
  const r = await fetch(url, {
    method: json || form ? 'POST' : 'GET',
    headers: {'xi-api-key': key(), ...(json ? {'Content-Type': 'application/json'} : {})},
    body: json ? JSON.stringify(json) : form,
  });
  if (!r.ok) die(`ElevenLabs answered ${r.status} to ${path}: ${(await r.text()).slice(0, 900)}`);
  const type = r.headers.get('content-type') ?? '';
  return type.includes('json') ? {json: await r.json(), headers: r.headers} : {bytes: Buffer.from(await r.arrayBuffer()), headers: r.headers};
};

export const balance = async () => {
  const {json} = await call('/v1/user/subscription');
  return {used: json.character_count, limit: json.character_limit, left: json.character_limit - json.character_count};
};

const n = (x) => Math.round(x).toLocaleString('en-US');

/**
 * Run paid requests behind the gate. `jobs` is [{label, path, query, json, form, save}]; `estimate` is in credits, or
 * null when ElevenLabs does not publish a price for this call. With dryRun, prints every request exactly and stops.
 */
export const spend = async ({what, jobs, estimate, basis, yes, dryRun}) => {
  if (!jobs.length) return console.log('Nothing to make.');
  if (dryRun) {
    for (const j of jobs) {
      const q = new URLSearchParams(Object.entries(j.query ?? {}).filter(([, v]) => v != null)).toString();
      console.log(`--- ${j.label}\nPOST ${API}${j.path}${q ? `?${q}` : ''}\nxi-api-key: (from ELEVENLABS_API_KEY)`);
      console.log(j.json ? `Content-Type: application/json\n\n${JSON.stringify(j.json, null, 2)}` : `multipart/form-data: ${[...j.form.keys()].join(', ')}`);
    }
  }
  console.log(`${what}: ${jobs.length} request(s), ${estimate == null ? 'price not published' : `about ${n(estimate)} credits`} (${basis}).`);
  if (dryRun) return console.log('Dry run: nothing was sent and nothing was spent.');
  const before = await balance();
  console.log(`The account has ${n(before.left)} of ${n(before.limit)} credits left.`);
  if (estimate != null && estimate > before.left) die('That is more than the account has left. Ask for fewer takes.');
  if (!yes) {
    console.log('Nothing has been sent. Run the same command with --yes to spend them.');
    process.exit(2);
  }
  for (const j of jobs) {
    const t0 = Date.now();
    const res = await call(j.path, j);
    const cost = res.headers.get('character-cost');
    await j.save(res, {cost: cost == null ? null : Number(cost), songId: res.headers.get('song-id'), requestId: res.headers.get('request-id')});
    console.log(`${j.label}: saved in ${((Date.now() - t0) / 1000).toFixed(0)} s${cost == null ? '' : `, ${n(cost)} credits`}`);
  }
  // the counter can lag a moment behind the last request
  let after = await balance();
  for (let i = 0; i < 5 && after.used === before.used; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    after = await balance();
  }
  const spent = after.used - before.used;
  if (spent <= 0) die('The credit counter did not move, so nothing was generated. Do not trust the files this run saved.');
  console.log(`Spent ${n(spent)} credits, ${n(after.left)} left.`);
};
