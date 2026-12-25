"""A photograph as it stands in the frame, 1920 by 1080, with a ruler over it, or with a flat grid laid on the four corners of something in it.

  corners.py picture.jpg out.jpg                              a line every 100 px, with its number: read the corners off it
  corners.py picture.jpg out.jpg x,y x,y x,y x,y [cols rows]   the grid as it would lie on that wall. It is right when its lines run along the
                                                              real ones: window bars, tiles, planks. Then the corners go into the film
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps


def homography(to, w, h):
    rows, b = [], []
    for (x, y), (u, v) in zip([(0, 0), (w, 0), (w, h), (0, h)], to):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        b += [u, v]
    return np.append(np.linalg.solve(np.array(rows, float), np.array(b, float)), 1).reshape(3, 3)


def main():
    src, out, *rest = sys.argv[1:]
    im = ImageOps.fit(Image.open(src).convert('RGB'), (1920, 1080), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    font = ImageFont.load_default(20)
    spots = [tuple(float(v) for v in a.split(',')) for a in rest if ',' in a]
    if not spots:
        for v in range(0, 1920, 100):
            d.line([(v, 0), (v, 1080)], fill=(255, 60, 60) if v % 500 == 0 else (255, 255, 255), width=1)
            d.text((v + 3, 2), str(v), fill=(255, 255, 0), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
        for v in range(100, 1080, 100):
            d.line([(0, v), (1920, v)], fill=(255, 60, 60) if v % 500 == 0 else (255, 255, 255), width=1)
            d.text((3, v + 2), str(v), fill=(255, 255, 0), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
    else:
        if len(spots) != 4:
            raise SystemExit('Give four corners: top left, top right, bottom right, bottom left, each as x,y')
        count = [int(a) for a in rest if ',' not in a] or [4, 4]
        cols, rows = count[0], count[-1]
        m = homography(spots, cols, rows)

        def at(x, y):
            p = m @ np.array([x, y, 1.0])
            return p[0] / p[2], p[1] / p[2]

        for i in range(cols + 1):
            d.line([at(i, 0), at(i, rows)], fill=(255, 40, 90), width=2)
        for i in range(rows + 1):
            d.line([at(0, i), at(cols, i)], fill=(255, 40, 90), width=2)
        x0, y0 = min(s[0] for s in spots) - 60, min(s[1] for s in spots) - 60
        x1, y1 = max(s[0] for s in spots) + 60, max(s[1] for s in spots) + 60
        im = im.crop((max(0, int(x0)), max(0, int(y0)), min(1920, int(x1)), min(1080, int(y1))))
        k = max(1.0, min(1800 / im.width, 1400 / im.height))
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(out, quality=90)


main()
