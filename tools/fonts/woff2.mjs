// Reads what the kit needs to know about a font straight from its .woff2 file: where its lines sit, which weights it
// really has and which characters it can draw. Nothing about a font is typed in by hand. No dependencies: the tables read
// here (head, hhea, fvar, cmap, name) are stored as they are inside one brotli stream (W3C WOFF2, section 5).
import zlib from 'node:zlib';

const TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];

const tables = (buf) => {
  if (buf.length < 48 || buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('This is not a .woff2 file.');
  if (buf.toString('latin1', 4, 8) === 'ttcf') throw new Error('This .woff2 holds a collection of fonts. Use a file with one font in it.');
  const count = buf.readUInt16BE(12);
  let p = 48;
  const base128 = () => {
    let n = 0;
    for (let i = 0; i < 5; i++) {
      const b = buf[p++];
      n = n * 128 + (b & 127);
      if (!(b & 128)) return n;
    }
    throw new Error('This .woff2 file is damaged.');
  };
  const dir = [];
  let at = 0;
  for (let i = 0; i < count; i++) {
    const flags = buf[p++];
    const index = flags & 63;
    const tag = index === 63 ? buf.toString('latin1', p, (p += 4)) : TAGS[index];
    const version = flags >> 6;
    let length = base128();
    const transformed = tag === 'glyf' || tag === 'loca' ? version !== 3 : version !== 0;
    if (transformed) length = base128();
    dir.push({tag, at, length, transformed});
    at += length;
  }
  const data = zlib.brotliDecompressSync(buf.subarray(p, p + buf.readUInt32BE(20)));
  return (tag) => {
    const t = dir.find((d) => d.tag === tag);
    return t && !t.transformed ? data.subarray(t.at, t.at + t.length) : null;
  };
};

/** Every character a cmap table maps, as sorted [first, last] ranges. */
const ranges = (t) => {
  const found = new Set();
  for (let i = 0; i < t.readUInt16BE(2); i++) {
    const s = t.subarray(t.readUInt32BE(4 + i * 8 + 4));
    const format = s.readUInt16BE(0);
    if (format === 4) {
      const n = s.readUInt16BE(6) / 2;
      for (let k = 0; k < n; k++) {
        const end = s.readUInt16BE(14 + k * 2);
        const start = s.readUInt16BE(16 + n * 2 + k * 2);
        const delta = s.readUInt16BE(16 + n * 4 + k * 2);
        const where = 16 + n * 6 + k * 2;
        const offset = s.readUInt16BE(where);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          const g = offset ? s.readUInt16BE(where + offset + (c - start) * 2) : c;
          if (offset ? g : (c + delta) & 0xffff) found.add(c);
        }
      }
    } else if (format === 12) {
      for (let k = 0; k < s.readUInt32BE(12); k++) for (let c = s.readUInt32BE(16 + k * 12); c <= s.readUInt32BE(20 + k * 12); c++) found.add(c);
    }
  }
  const out = [];
  for (const c of [...found].sort((a, b) => a - b)) {
    const last = out[out.length - 1];
    if (last && last[1] === c - 1) last[1] = c;
    else out.push([c, c]);
  }
  return out;
};

/** {ascent, descent} in em (both positive), the `weight` and `italic` it calls itself, `axes` by tag as [min, max], and `chars` as [first, last] ranges. */
export const readFont = (buf) => {
  const table = tables(buf);
  const [head, hhea, cmap, fvar, os2] = ['head', 'hhea', 'cmap', 'fvar', 'OS/2'].map(table);
  if (!head || !hhea || !cmap) throw new Error('This .woff2 file has no line metrics or no characters in it.');
  const em = head.readUInt16BE(18);
  const axes = {};
  if (fvar) {
    const from = fvar.readUInt16BE(4);
    const size = fvar.readUInt16BE(10);
    for (let i = 0; i < fvar.readUInt16BE(8); i++) {
      const a = from + i * size;
      axes[fvar.toString('latin1', a, a + 4)] = [fvar.readInt32BE(a + 4) / 65536, fvar.readInt32BE(a + 12) / 65536];
    }
  }
  const round = (n) => Math.round(n * 10000) / 10000;
  return {ascent: round(hhea.readInt16BE(4) / em), descent: round(-hhea.readInt16BE(6) / em), weight: os2 ? os2.readUInt16BE(4) : null, italic: Boolean(head.readUInt16BE(44) & 2), axes, chars: ranges(cmap)};
};

export const covers = (chars, ch) => {
  const c = ch.codePointAt(0);
  return chars.some(([a, b]) => c >= a && c <= b);
};
