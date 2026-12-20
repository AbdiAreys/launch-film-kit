// Pure parts of the sketch contact sheet and the pick: the HTML page, the prefs record, the memory log line, and
// resolving what a pick means against the devices and the strikes. No file IO.

const ESC = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};

/** Escapes text for HTML content and attribute values. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

const strikeOf = (strikes, id) => {
  if (!strikes) return '';
  if (strikes instanceof Map) return strikes.get(id) ?? '';
  return strikes[id] ?? '';
};

const fileOf = (files, id, i) => {
  if (!files) return '';
  if (files instanceof Map) return files.get(id) ?? '';
  if (Array.isArray(files)) {
    const hit = files.find((f) => f && typeof f === 'object' && f.id === id);
    if (hit) return hit.file ?? hit.path ?? '';
    return typeof files[i] === 'string' ? files[i] : '';
  }
  return files[id] ?? '';
};

/**
 * A self-contained HTML contact sheet: a 4-across grid of figures with the still (a relative image path from `files`
 * keyed by device id), the id, the device sentence and the strike reason. Struck figures sit at 45% opacity.
 */
export const contactHtml = ({film, devices, strikes, files}) => {
  const alive = devices.filter((d) => !strikeOf(strikes, d.id)).map((d) => d.id);
  const ids = alive.length ? alive.join(',') : '<ids>';
  const next = `npm run pick -- ${film} ${ids}`;
  const figures = devices
    .map((d, i) => {
      const reason = strikeOf(strikes, d.id);
      const src = fileOf(files, d.id, i);
      const sentence = d.device ?? d.sentence ?? '';
      const img = src ? `<img src="${esc(src)}" alt="${esc(d.id)}">` : '<div class="missing">no still rendered</div>';
      const why = reason ? `<div class="why">struck: ${esc(reason)}</div>` : '';
      return `<figure${reason ? ' class="struck"' : ''}>${img}<figcaption><span class="id">${esc(d.id)}</span> ${esc(sentence)}${why}</figcaption></figure>`;
    })
    .join('\n      ');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(film)} sketches</title>
<style>
  * { box-sizing: border-box; border-radius: 0; }
  html, body { margin: 0; background: #fff; color: #111; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  .next { margin: 20px 24px 0; font-size: 16px; }
  .next code { font-family: ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace; }
  .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; padding: 16px 24px 24px; }
  figure { margin: 0; border: 1px solid #ddd; background: #fff; }
  figure.struck { opacity: 0.45; }
  figure img { display: block; width: 100%; height: auto; }
  .missing { padding: 80px 12px; text-align: center; color: #777; font-size: 14px; }
  figcaption { padding: 10px 12px; font-size: 14px; line-height: 1.35; }
  .id { font-weight: 700; }
  .why { margin-top: 4px; color: #b42318; }
</style>
</head>
<body>
<p class="next">Next: <code>${esc(next)}</code></p>
<div class="grid">
      ${figures}
</div>
</body>
</html>
`;
};

/** One prefs.jsonl line (no trailing newline): at, film, picked, rejected, and the sentence of each picked device. */
export const pickRecord = ({film, picked, rejected, devices, at}) => {
  const pick = Array.isArray(picked) ? [...picked] : picked == null ? [] : [picked];
  const reject = Array.isArray(rejected) ? [...rejected] : rejected == null ? [] : [rejected];
  let sentences;
  if (Array.isArray(devices)) {
    const byId = new Map(devices.map((d) => [d.id, d.device ?? d.sentence ?? '']));
    sentences = Object.fromEntries(pick.map((id) => [id, byId.get(id) ?? '']));
  } else if (devices instanceof Map) {
    sentences = Object.fromEntries([...devices].filter(([id]) => pick.includes(id)));
  } else {
    sentences = Object.fromEntries(pick.filter((id) => devices && id in devices).map((id) => [id, devices[id]]));
  }
  return JSON.stringify({
    at: at ?? new Date().toISOString(),
    film,
    picked: pick,
    rejected: reject,
    devices: sentences,
  });
};

/** One memory/devices.log line: date | film | device sentence. */
export const logLine = ({film, device, date = new Date().toISOString().slice(0, 10)}) => `${date} | ${film} | ${device}`;

/**
 * Resolves a pick against the devices and the strikes. Unknown ids are errors; picking a struck device is an error
 * that names the reason. `rejected` defaults to every alive (not struck) device that was not picked.
 */
export const resolvePick = (devices, strikes, picked, rejected) => {
  const ids = devices.map((d) => d.id);
  const known = new Set(ids);
  const list = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
  const pick = [...new Set(list(picked))];
  const errors = [];
  for (const id of pick) {
    if (!known.has(id)) errors.push(`${id}: no such device in devices.md.`);
    else {
      const reason = strikeOf(strikes, id);
      if (reason) errors.push(`${id}: struck, cannot pick: ${reason}`);
    }
  }
  let reject;
  if (rejected === undefined || rejected === null) {
    const pickedSet = new Set(pick);
    reject = ids.filter((id) => !pickedSet.has(id) && !strikeOf(strikes, id));
  } else {
    reject = [...new Set(list(rejected))];
    for (const id of reject) {
      if (!known.has(id)) errors.push(`${id}: no such device in devices.md.`);
      else if (pick.includes(id)) errors.push(`${id}: both picked and rejected.`);
    }
  }
  return {picked: pick, rejected: reject, errors};
};
