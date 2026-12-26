// Contact sheets that hold every frame of a film, one sheet per gridful, with a 3-letter code in the head strip.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ensureDir, ffmpegOk, pool} from '../study/lib.mjs';
import {SLATE_ALPHABET, slateBoxes} from '../study/slate.mjs';

export const FRAME_SHEET = {cols: 5, rows: 6, width: 320, height: 180, gap: 4, head: 56};

/** Split a frame count into sheets of up to perSheet frames, with frame numbers and times in seconds. */
export function framePlan({frames, fps, perSheet = 30}) {
  const total = Math.floor(Number(frames));
  const each = Math.floor(Number(perSheet));
  if (!(total > 0) || !(each > 0) || !(fps > 0)) return [];
  const plan = [];
  for (let first = 0; first < total; first += each) {
    const last = Math.min(total - 1, first + each - 1);
    const index = plan.length + 1;
    plan.push({
      index,
      file: `f-${String(index).padStart(3, '0')}.jpg`,
      first,
      last,
      from: Math.round((first / fps) * 1000) / 1000,
      to: Math.round((last / fps) * 1000) / 1000,
    });
  }
  return plan;
}

/** Random code of n letters from the slate alphabet, drawn large enough to read in the head strip. */
export function makeCode(n = 3, rand = Math.random) {
  const count = Math.max(0, Math.floor(Number(n)));
  let code = '';
  for (let i = 0; i < count; i++) {
    const r = Number(rand());
    const pick = Math.min(SLATE_ALPHABET.length - 1, Math.max(0, Math.floor((Number.isFinite(r) ? r : 0) * SLATE_ALPHABET.length)));
    code += SLATE_ALPHABET[pick];
  }
  return code;
}

/** Write one JPEG per planned sheet, then stamp each sheet's code into its head strip. */
export async function frameSheets(file, dir, {frames, fps, rand = Math.random}) {
  ensureDir(dir);
  const {cols, rows, width, height, gap, head} = FRAME_SHEET;
  const plan = framePlan({frames, fps, perSheet: cols * rows});
  if (!plan.length) return [];

  const sheetW = cols * width + gap * (cols - 1);
  const bodyH = rows * height + gap * (rows - 1);
  const sheetH = head + bodyH;
  const cellW = width + gap;
  const cellH = height + gap;
  const vf = [
    `scale=${width}:${height}:force_original_aspect_ratio=decrease`,
    `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:black`,
    'setsar=1',
    `pad=${cellW}:${cellH}:0:0:0x404040`,
    `tile=${cols}x${rows}:padding=0:margin=0:color=black`,
    `crop=${sheetW}:${bodyH}:0:0`,
    `pad=${sheetW}:${sheetH}:0:${head}:black`,
  ].join(',');
  const pattern = path.join(dir, 'f-%03d.jpg');
  await ffmpegOk(
    ['-y', '-i', file, '-an', '-sn', '-vf', vf, '-frames:v', String(plan.length), '-fps_mode', 'passthrough', '-start_number', '1', '-q:v', '2', pattern],
    'frame sheets',
  );

  const coded = plan.map((entry) => ({...entry, code: makeCode(3, rand)}));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-frame-codes-'));
  try {
    await pool(coded, 4, async (entry) => {
      const out = path.join(dir, entry.file);
      if (!fs.existsSync(out)) throw new Error(`frame sheet ${entry.file} was not written`);
      const tmpOut = path.join(tmp, entry.file);
      await ffmpegOk(['-y', '-i', out, '-vf', slateBoxes(entry.code, sheetW, head), '-frames:v', '1', '-update', '1', '-q:v', '2', tmpOut], 'frame code');
      fs.copyFileSync(tmpOut, out);
      return entry;
    });
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
  return coded;
}

/** One prompt line per sheet naming its file, frame range and time range. */
export function frameText(plan, fps) {
  if (!Array.isArray(plan)) return [];
  return plan.map((entry) => {
    const from = (entry.first / fps).toFixed(3);
    const to = (entry.last / fps).toFixed(3);
    return `${entry.file}: frames ${entry.first} to ${entry.last}, ${from} s to ${to} s`;
  });
}
