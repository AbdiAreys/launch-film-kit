"""Letters as outlines, in thousandths of the size of the type, for src/engine/letters.ts. Run by tools/cli/fonts.mjs (npm run fonts -- outlines).

python outlines.py <out.json> <text> <font.woff2 | font.ttf>... : each letter comes from the first font that has it. Straight sides are divided too, so that a word can be bent, pulled and turned into another.
"""
import json
import sys

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

STEP = 0.05  # the longest piece of a straight side, in ems


def outlines(font, ch):
    glyphs, em = font.getGlyphSet(), font["head"].unitsPerEm
    glyph = glyphs[font.getBestCmap()[ord(ch)]]
    pen = DecomposingRecordingPen(glyphs)
    glyph.draw(pen)
    out, cur, p = [], [], None

    def line(a, b):
        n = max(1, int(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5 // (STEP * em)))
        cur.extend((a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1))

    for op, a in pen.value:
        if op == "moveTo":
            cur, p = [a[0]], a[0]
        elif op == "lineTo":
            line(p, a[0])
            p = a[0]
        elif op == "curveTo":
            pts = [p, *a]
            for i in range(1, 9):
                t, s = i / 8, 1 - i / 8
                cur.append(tuple(s**3 * pts[0][k] + 3 * s * s * t * pts[1][k] + 3 * s * t * t * pts[2][k] + t**3 * pts[3][k] for k in (0, 1)))
            p = a[2]
        elif op == "qCurveTo":
            pts = list(a)
            if pts[-1] is None:
                pts = pts[:-1] + [((pts[-2][0] + pts[0][0]) / 2, (pts[-2][1] + pts[0][1]) / 2)]
                p = p or pts[-1]
                cur = cur or [p]
            off, end = pts[:-1], pts[-1]
            for i, c in enumerate(off):
                e = end if i == len(off) - 1 else ((c[0] + off[i + 1][0]) / 2, (c[1] + off[i + 1][1]) / 2)
                for k in range(1, 7):
                    t, s = k / 6, 1 - k / 6
                    cur.append((s * s * p[0] + 2 * s * t * c[0] + t * t * e[0], s * s * p[1] + 2 * s * t * c[1] + t * t * e[1]))
                p = e
            if not off:
                line(p, end)
                p = end
        elif op in ("closePath", "endPath"):
            if len(cur) > 2:
                if abs(cur[0][0] - p[0]) + abs(cur[0][1] - p[1]) > 1:
                    line(p, cur[0])
                out.append([round(v / em * 1000) for q in cur for v in q])
            cur = []
    return {"w": round(glyph.width / em * 1000), "c": out}


def main():
    out, text, *files = sys.argv[1:]
    fonts = [TTFont(f) for f in files]
    made, missing = {}, []
    for ch in sorted(set(text) - {" "}):
        font = next((f for f in fonts if ord(ch) in f.getBestCmap()), None)
        if font is None:
            missing.append(ch)
        else:
            made[ch] = outlines(font, ch)
    if missing:
        sys.exit("The font has no " + " ".join(f"U+{ord(c):04X}" for c in missing) + ". Choose one that has every letter the film says.")
    with open(out, "w", encoding="utf8", newline="\n") as f:
        json.dump(made, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(made)} letters")


if __name__ == "__main__":
    main()
