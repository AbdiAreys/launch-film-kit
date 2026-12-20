# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy>=2,<3", "pillow>=10,<13"]
# ///
"""Draw out/audit/<name>/timeline.png: 24 thumbnails, the motion curve, the audio waveform, cut lines and red flags
numbered to match the printed findings. White ground, dark grey lines, one red for flags.

  uv run tools/audit/timeline.py out/hourfold/demo.mp4 --data out/audit/hourfold/audit.json --out out/audit/hourfold/timeline.png
"""
import argparse
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W = 2400
LEFT = 120
RIGHT = 50
PLOT_W = W - LEFT - RIGHT
WHITE = (255, 255, 255)
INK = (38, 38, 38)
GREY = (110, 110, 110)
LIGHT = (210, 210, 210)
RED = (198, 30, 30)


def font(size):
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def text_wh(draw, text, fnt):
    box = draw.textbbox((0, 0), text, font=fnt)
    return box[2] - box[0], box[3] - box[1], box


def centered(draw, cx, cy, text, fnt, fill):
    w, h, box = text_wh(draw, text, fnt)
    draw.text((cx - w / 2 - box[0], cy - h / 2 - box[1]), text, font=fnt, fill=fill)


def right_label(draw, x, cy, text, fnt, fill):
    w, h, box = text_wh(draw, text, fnt)
    draw.text((x - w - box[0], cy - h / 2 - box[1]), text, font=fnt, fill=fill)


def grab_frame(video, t, w, h):
    r = subprocess.run(
        [
            'ffmpeg', '-v', 'error', '-ss', f'{max(0.0, t):.4f}', '-i', video, '-frames:v', '1',
            '-vf', f'scale={w}:{h}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-',
        ],
        capture_output=True,
    )
    if r.returncode != 0 or len(r.stdout) < w * h * 3:
        return None
    return Image.frombytes('RGB', (w, h), r.stdout[: w * h * 3])


def fmt_axis(t):
    t = max(0, int(round(t)))
    return f'{t // 60}:{t % 60:02d}'


def main():
    ap = argparse.ArgumentParser(description='Draw an audit timeline sheet from a video and its audit.json.')
    ap.add_argument('video')
    ap.add_argument('--data', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()

    data = json.loads(Path(a.data).read_text(encoding='utf-8'))
    video = data.get('video') or {}
    fps = float(video.get('fps') or 30.0)
    motion = [float(v) for v in (data.get('motion') or [])]
    duration = float(data.get('duration') or (len(motion) / fps if motion else 1.0))
    if duration <= 0:
        duration = 1.0
    rms = [float(v) for v in (data.get('rms') or [])]
    rms_step = float(data.get('rmsStep') or 0.05)
    cuts = [float(t) for t in (data.get('cuts') or [])]
    findings = [f for f in (data.get('findings') or []) if isinstance(f.get('time'), (int, float)) and f.get('n') is not None]
    aspect = (float(video.get('height') or 9) / float(video.get('width') or 16)) if video.get('width') else 9 / 16

    # measure flag badges first so the sheet height can fit stacked rows
    f_flag = font(16)
    dummy = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    flags = []
    for f in findings:
        t = min(duration, max(0.0, float(f['time'])))
        x = LEFT + t / duration * PLOT_W
        label = str(f['n'])
        tw, _, _ = text_wh(dummy, label, f_flag)
        flags.append({'x': x, 't': t, 'label': label, 'bw': max(24, tw + 13), 'bh': 22, 'level': f.get('level')})
    flags.sort(key=lambda v: v['x'])
    rows = []
    for fl in flags:
        placed = False
        for idx, row in enumerate(rows):
            if fl['x'] - fl['bw'] / 2 - 3 > row[-1]['x'] + row[-1]['bw'] / 2 + 3:
                row.append(fl)
                fl['row'] = idx
                placed = True
                break
        if not placed:
            rows.append([fl])
            fl['row'] = len(rows) - 1

    ty = 62
    n_thumbs = 24
    gap = 4
    tw = (PLOT_W - (n_thumbs - 1) * gap) // n_thumbs
    th = max(2, int(round(tw * aspect)))
    my0, my1 = ty + th + 40, ty + th + 160
    wy0, wy1 = my1 + 36, my1 + 156
    fy = wy1 + 18
    badge_h = 22
    badge_gap = 4
    rows_used = max(1, len(rows)) if rows else 0
    ay = fy + rows_used * (badge_h + badge_gap) + 26
    height = ay + 48

    img = Image.new('RGB', (W, height), WHITE)
    draw = ImageDraw.Draw(img)
    f_title = font(21)
    title = f"audit timeline   {data.get('name') or Path(a.video).stem}   {duration:.2f} s"
    draw.text((LEFT, 18), title, font=f_title, fill=INK)

    # thumbnails
    for i in range(n_thumbs):
        t = min(max(0.0, (i + 0.5) * duration / n_thumbs), max(0.0, duration - 0.02))
        x = LEFT + i * (tw + gap)
        frame = grab_frame(a.video, t, tw, th)
        if frame is not None:
            img.paste(frame, (x, ty))
        else:
            draw.rectangle([x, ty, x + tw - 1, ty + th - 1], fill=(232, 232, 232))
        draw.rectangle([x, ty, x + tw - 1, ty + th - 1], outline=GREY, width=1)

    # band labels and light baselines
    f_label = font(17)
    right_label(draw, LEFT - 16, (my0 + my1) / 2, 'motion', f_label, GREY)
    right_label(draw, LEFT - 16, (wy0 + wy1) / 2, 'sound', f_label, GREY)
    for y in (my1, (wy0 + wy1) / 2, wy1):
        draw.line([(LEFT, y), (LEFT + PLOT_W, y)], fill=LIGHT, width=1)

    # cut lines
    for t in cuts:
        x = LEFT + min(1.0, max(0.0, t / duration)) * PLOT_W
        draw.line([(x, my0 - 10), (x, wy1 + 6)], fill=GREY, width=1)

    # motion energy curve
    if motion:
        peak = max(motion)
        if peak <= 0:
            draw.line([(LEFT, my1), (LEFT + PLOT_W, my1)], fill=INK, width=2)
        else:
            pts = []
            for i, v in enumerate(motion):
                t = i / fps
                x = LEFT + min(1.0, max(0.0, t / duration)) * PLOT_W
                y = my1 - min(1.0, max(0.0, v / peak)) * (my1 - my0)
                pts.append((x, y))
            if len(pts) >= 2:
                draw.line(pts, fill=INK, width=2, joint='curve')
            else:
                draw.ellipse([pts[0][0] - 2, pts[0][1] - 2, pts[0][0] + 2, pts[0][1] + 2], fill=INK)
    else:
        centered(draw, LEFT + PLOT_W / 2, (my0 + my1) / 2, 'no motion data', f_label, GREY)

    # audio waveform
    if rms and max(rms) > 0:
        peak = max(rms)
        ym = (wy0 + wy1) / 2
        half_h = (wy1 - wy0) / 2 - 2
        for i, v in enumerate(rms):
            x = LEFT + min(1.0, max(0.0, ((i + 0.5) * rms_step) / duration)) * PLOT_W
            half = min(half_h, (v / peak) * half_h)
            if half < 0.5:
                continue
            draw.line([(x, ym - half), (x, ym + half)], fill=(62, 62, 62), width=1)
    else:
        centered(draw, LEFT + PLOT_W / 2, (wy0 + wy1) / 2, 'no audio', f_label, GREY)

    # red flags and numbered badges
    if flags:
        f_badge = font(16)
        for fl in flags:
            x = fl['x']
            draw.line([(x, ty - 4), (x, wy1 + 8)], fill=RED, width=2)
        for fl in flags:
            cx = min(max(fl['x'], LEFT + fl['bw'] / 2), LEFT + PLOT_W - fl['bw'] / 2)
            cy = fy + fl['row'] * (badge_h + badge_gap) + badge_h / 2
            x0, y0 = cx - fl['bw'] / 2, cy - badge_h / 2
            draw.rounded_rectangle([x0, y0, x0 + fl['bw'], y0 + badge_h], radius=6, fill=RED)
            centered(draw, cx, cy, fl['label'], f_badge, WHITE)

    # time axis
    draw.line([(LEFT, ay), (LEFT + PLOT_W, ay)], fill=INK, width=1)
    steps = [1, 2, 5, 10, 15, 20, 30, 60, 120]
    step = next((s for s in steps if duration / s <= 12), 300)
    f_axis = font(15)
    t = 0.0
    last_x = -1e9
    while t <= duration + 1e-9:
        x = LEFT + min(1.0, max(0.0, t / duration)) * PLOT_W
        draw.line([(x, ay), (x, ay + 6)], fill=INK, width=1)
        centered(draw, x, ay + 22, fmt_axis(t), f_axis, GREY)
        last_x = x
        t += step
    if LEFT + PLOT_W - last_x > 34:
        centered(draw, LEFT + PLOT_W, ay + 22, fmt_axis(duration), f_axis, GREY)

    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, optimize=True)


if __name__ == '__main__':
    main()
