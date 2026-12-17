// Step 3: check the model against the measurements. Parsing replies, timestamps, agreement score, tables with film time.
import {fmtTime, parseTime} from './lib.mjs';

export const TOLERANCE_FRAMES = 2;

/** Pull one JSON object out of a model reply (code fences, prose around it, trailing commas). Throws if none. */
export function parseJsonReply(text) {
  if (typeof text !== 'string') throw new Error('empty reply');
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence && fence[1].includes('{')) t = fence[1].trim();
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('no JSON object in reply');
  t = t.slice(a, b + 1);
  try {
    return JSON.parse(t);
  } catch {
    return JSON.parse(t.replace(/,\s*([}\]])/g, '$1'));
  }
}

const arr = (x) => (Array.isArray(x) ? x : []);
const str = (x) => (x == null ? '' : String(x).replace(/\s+/g, ' ').trim());
const num = (x) => {
  const n = parseTime(typeof x === 'string' ? x : Number(x));
  return n == null || Number.isNaN(n) ? null : n;
};

/** Convert one clip reply (clip seconds) to a log in film seconds. */
export function normalizeClipLog(reply, clipStart) {
  const T = (x) => {
    const n = num(x);
    return n == null ? null : n + clipStart;
  };
  return {
    shots: arr(reply.shots).map((s) => ({
      in: T(s.in), out: T(s.out), on_screen: str(s.on_screen), framing: str(s.framing), lens: str(s.lens),
      camera_move: str(s.camera_move), easing: str(s.easing), light_materials: str(s.light_materials), exit: str(s.exit),
    })).filter((s) => s.in != null),
    text: arr(reply.text).map((s) => ({
      in: T(s.in), out: T(s.out), words: str(s.words), type_style: str(s.type_style),
      height_pct: s.height_pct == null ? null : Number(s.height_pct), arrives: str(s.arrives), leaves: str(s.leaves),
    })).filter((s) => s.in != null),
    motion: arr(reply.motion).map((s) => ({
      at: T(s.at), what: str(s.what), from: str(s.from), to: str(s.to), frames: s.frames == null ? null : Number(s.frames), easing: str(s.easing),
    })).filter((s) => s.at != null),
    audio: arr(reply.audio).map((s) => ({
      at: T(s.at), duration: s.duration == null ? null : Number(s.duration), sound: str(s.sound), layers: str(s.layers),
      level: str(s.level), picture_event: str(s.picture_event),
    })).filter((s) => s.at != null),
    palette: arr(reply.palette).map(str).filter(Boolean),
    notes: str(reply.notes),
  };
}

export function nearest(t, list) {
  let best = null;
  for (const c of list) if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c;
  return best;
}

/**
 * Compare the model's shot starts with the measured cuts.
 * @param {number[]} boundaries model shot starts in film seconds (not the first shot of a clip)
 * @param {number[]} cuts measured cuts, film seconds
 * @returns {{matched:number, flagged:Array, missed:number[], score:number}} score = F1 over cuts and boundaries, 0..1
 */
export function agreement(boundaries, cuts, fps, tolFrames = TOLERANCE_FRAMES) {
  const tol = tolFrames / fps + 0.006; // models give times to 0.01 s
  const flagged = [];
  const hit = new Set();
  let tp = 0;
  for (const b of boundaries) {
    const c = nearest(b, cuts);
    if (c !== null && Math.abs(c - b) <= tol + 1e-9) {
      tp++;
      hit.add(c);
    } else {
      flagged.push({time: b, nearestCut: c, offFrames: c === null ? null : (b - c) * fps});
    }
  }
  const missed = cuts.filter((c) => !hit.has(c));
  const denom = 2 * tp + flagged.length + missed.length;
  return {matched: tp, flagged, missed, score: denom ? (2 * tp) / denom : 1};
}

/** Shot starts to compare: every shot's `in`, except shots that open a clip (their start is the clip edge, not a cut). */
export function shotBoundaries(clipLogs, clips, fps, cuts = []) {
  const out = [];
  clipLogs.forEach((log, i) => {
    const edge = clips[i].start;
    // a clip that starts on a measured cut: its first shot is that cut
    if (i > 0 && cuts.some((c) => Math.abs(c - edge) <= 0.5 / fps)) out.push(edge);
    for (const s of log.shots) if (s.in - edge > 0.5 / fps) out.push(s.in);
  });
  return out.sort((a, b) => a - b);
}

/** BPM figures in a reply ("Tempo (BPM): 100", "100 BPM", "about 100 bpm"). First plausible one wins. */
export function parseBpm(text) {
  if (!text) return null;
  const pats = [/BPM[^0-9\n]{0,24}(\d{2,3}(?:\.\d+)?)/i, /(\d{2,3}(?:\.\d+)?)\s*(?:-\s*\d{2,3}\s*)?BPM/i];
  for (const re of pats) {
    const m = text.match(re);
    if (m && Number(m[1]) >= 40 && Number(m[1]) <= 240) return Number(m[1]);
  }
  return null;
}

export function checkBpm(modelBpm, measuredBpm, tolPct = 3) {
  if (modelBpm == null || measuredBpm == null) return {status: 'unchecked', note: measuredBpm == null ? 'no measured tempo to compare with' : 'the model gave no tempo'};
  const r = modelBpm / measuredBpm;
  if (Math.abs(r - 1) * 100 <= tolPct) return {status: 'agree', ratio: r, note: `model ${modelBpm} BPM, measured ${measuredBpm.toFixed(1)} BPM`};
  const octave = [0.5, 2].some((k) => Math.abs(r - k) * 100 / k <= tolPct);
  return {status: octave ? 'octave' : 'disagree', ratio: r, note: `model ${modelBpm} BPM, measured ${measuredBpm.toFixed(1)} BPM${octave ? ' (half or double time; the measured value wins)' : ' (the measured value wins)'}`};
}

const cell = (x) => str(x).replace(/\|/g, '/') || '-';

/** If t is within tolerance of a measured cut, say so and give the measured time; else mark it as unconfirmed. */
export function shotTimeCell(t, cuts, fps, clipEdge = false) {
  if (t == null) return '-';
  const c = nearest(t, cuts);
  if (c !== null && Math.abs(c - t) <= TOLERANCE_FRAMES / fps + 0.006) return fmtTime(c, 3);
  if (clipEdge) return fmtTime(t, 3);
  return `${fmtTime(t, 3)} (est.)`;
}

export function shotTable(clipLogs, clips, cuts, fps, sheetLink = () => null) {
  const rows = [];
  clipLogs.forEach((log, i) => {
    log.shots.forEach((s) => {
      const edgeIn = Math.abs(s.in - clips[i].start) < 0.5 / fps;
      const c = nearest(s.in, cuts);
      let check = 'cut confirmed';
      const link = c !== null ? sheetLink(c) : null;
      if (!edgeIn && !(c !== null && Math.abs(c - s.in) <= TOLERANCE_FRAMES / fps + 0.006)) {
        check = c === null ? 'NO MEASURED CUT' : `OFF ${(((s.in - c) * fps) >= 0 ? '+' : '') + ((s.in - c) * fps).toFixed(1)} frames from cut ${fmtTime(c, 3)}`;
      } else if (edgeIn) check = 'clip start';
      if (link && !edgeIn) check += ` [frames](${link})`;
      rows.push([
        shotTimeCell(s.in, cuts, fps, edgeIn), shotTimeCell(s.out, cuts, fps, true), s.on_screen, s.framing, s.lens,
        [s.camera_move, s.easing].filter(Boolean).join('; '), s.light_materials, s.exit, check,
      ]);
    });
  });
  const head = '| # | in | out | on screen | framing | lens | camera move and easing | light and materials | how it leaves | check |\n|---|---|---|---|---|---|---|---|---|---|';
  return head + '\n' + rows.map((r, i) => `| ${i + 1} | ${r.map(cell).join(' | ')} |`).join('\n');
}

export function textTable(clipLogs) {
  const rows = clipLogs.flatMap((l) => l.text).sort((a, b) => a.in - b.in);
  if (!rows.length) return '_No on-screen text reported._';
  return ['| in | out | words | type style | size (% of frame height) | arrives | leaves |', '|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${fmtTime(r.in)} | ${r.out == null ? '-' : fmtTime(r.out)} | ${cell(r.words)} | ${cell(r.type_style)} | ${r.height_pct == null || Number.isNaN(r.height_pct) ? '-' : r.height_pct} | ${cell(r.arrives)} | ${cell(r.leaves)} |`)].join('\n');
}

export function motionTable(clipLogs) {
  const rows = clipLogs.flatMap((l) => l.motion).sort((a, b) => a.at - b.at);
  if (!rows.length) return '_No motion moves reported._';
  return ['| at | move | from | to | frames | easing |', '|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${fmtTime(r.at)} | ${cell(r.what)} | ${cell(r.from)} | ${cell(r.to)} | ${r.frames == null || Number.isNaN(r.frames) ? '-' : r.frames} | ${cell(r.easing)} |`)].join('\n');
}

export function audioTable(clipLogs) {
  const rows = clipLogs.flatMap((l) => l.audio).sort((a, b) => a.at - b.at);
  if (!rows.length) return '_No audible events reported._';
  return ['| at | length (s) | sound | layers | level | picture event it lands on |', '|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${fmtTime(r.at)} | ${r.duration == null || Number.isNaN(r.duration) ? '-' : r.duration} | ${cell(r.sound)} | ${cell(r.layers)} | ${cell(r.level)} | ${cell(r.picture_event)} |`)].join('\n');
}

export function countWords(clipLogs) {
  return clipLogs.flatMap((l) => l.text).reduce((n, t) => n + (t.words.match(/[\p{L}\p{N}'’-]+/gu) || []).length, 0);
}
