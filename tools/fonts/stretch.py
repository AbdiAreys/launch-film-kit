"""Takes letters out of a variable font as outlines that can be blended, so a film can fit a letter to any box.

    uv run --with fonttools --with brotli tools/fonts/stretch.py <font.woff2> <letters> <out.json>

Every letter is written at three widths and three weights. The outlines of a variable font have the same points in every
master, so src/engine/stretch.ts can put a letter anywhere in between without scaling its strokes.
Run it through: npm run fonts -- stretch <film> "<what the film says>"
"""
import io
import json
import sys
from pathlib import Path

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

src, letters, target = Path(sys.argv[1]).read_bytes(), sorted(set(sys.argv[2]) - {" "}), Path(sys.argv[3])
axes = {a.axisTag: a for a in TTFont(io.BytesIO(src))["fvar"].axes}
for tag, name in (("wdth", "width"), ("wght", "weight")):
    if tag not in axes:
        raise SystemExit(f"This font has no {name} axis. Letters that stretch need one with both: anybody, roboto-flex, archivo, mona-sans.")


def three(tag, usual):  # its narrowest, its ordinary self and its widest
    a = axes[tag]
    return [a.minValue, usual if a.minValue < usual < a.maxValue else (a.minValue + a.maxValue) / 2, a.maxValue]


widths, weights = three("wdth", 100), three("wght", 400)
out = {"widths": widths, "weights": weights, "cap": 0, "tall": 0, "letters": {}}
for wt in weights:
    for wd in widths:
        f = instantiateVariableFont(TTFont(io.BytesIO(src)), {**{t: a.defaultValue for t, a in axes.items()}, "wdth": wd, "wght": wt}, overlap=0)
        out["cap"] = f["OS/2"].sCapHeight
        glyphs, cmap = f.getGlyphSet(), f.getBestCmap()
        for ch in letters:
            if ord(ch) not in cmap:
                raise SystemExit(f'The font has no "{ch}".')
            pen = DecomposingRecordingPen(glyphs)
            glyphs[cmap[ord(ch)]].draw(pen)
            ops, pts = [], []
            for op, args in pen.value:
                if op == "qCurveTo":  # a run of quadratics: the points between two off-curve points are written out
                    offs, end = args[:-1], args[-1]
                    if end is None:
                        raise SystemExit(f'"{ch}" has a contour with no point on it, which this tool cannot read. Try another font.')
                    for i, p in enumerate(offs):
                        q = end if i == len(offs) - 1 else ((p[0] + offs[i + 1][0]) / 2, (p[1] + offs[i + 1][1]) / 2)
                        ops.append("Q")
                        pts += [*p, *q]
                else:
                    ops.append({"moveTo": "M", "lineTo": "L", "closePath": "Z", "endPath": "Z", "curveTo": "C"}[op])
                    for p in args:
                        pts += p
            g = out["letters"].setdefault(ch, {"ops": "".join(ops), "at": []})
            if g["ops"] != "".join(ops):
                raise SystemExit(f'"{ch}" does not have the same points at every weight, so it cannot be blended. Try another font.')
            g["at"].append([round(v) for v in pts])
out["tall"] = max([out["cap"]] + [max(a[1::2]) for g in out["letters"].values() for a in g["at"]])
target.write_text(json.dumps(out, separators=(",", ":")), encoding="utf8")
print(f"{len(letters)} letters, {target.stat().st_size // 1024} KB")
