"""Sheets of paper without a cloth simulation: they lie on each other, curl at the corners, get pressed, and blow away.

Every shape is worked out directly for a given frame, so a page can be art-directed (it lands on frame 30 because you say
so) and any single frame can be rendered on its own. Two ideas do the work:

    Pile   a height map of the table. Pages are laid into it one by one, bottom first, and each is draped over what is
           already there, so they never cut through one another.
    roll   bends a flat sheet along one direction without stretching it, which is the only way real paper bends.

Units are metres. A sheet's own coordinates run from its centre, x right and y up the page."""
import math

import numpy as np


class Sheet:
    """A w x h page as a grid of points."""

    def __init__(self, w, h, step=0.004):
        self.w, self.h = w, h
        self.nx, self.ny = round(w / step), round(h / step)
        X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, self.nx + 1), np.linspace(-h / 2, h / 2, self.ny + 1))
        self.flat = np.stack([X, Y], -1)  # (ny + 1, nx + 1, 2), the same order as common.grid()

    def corners(self, points):
        """Top left, top right, bottom right, bottom left of any per-point array."""
        p = np.asarray(points).reshape(self.ny + 1, self.nx + 1, -1)
        return p[[-1, -1, 0, 0], [0, -1, -1, 0]]


def curl(flat, w, h, lifts, reach=0.075):
    """Height of a page whose corners stand up by lifts = (tl, tr, br, bl), each along its own soft diagonal fold."""
    z = np.zeros(flat.shape[:2])
    half = np.array([w, h]) / 2
    for lift, sx, sy in zip(lifts, (-1, 1, 1, -1), (1, 1, -1, -1)):
        d = np.array([sx, sy]) / math.sqrt(2)
        far = half @ np.abs(d)
        z += lift * np.clip((flat @ d - (far - reach)) / reach, 0, 1) ** 2.2
    return z


def blur(z):
    """Smooth a height field a little, leaving its edges free."""
    p = np.pad(z, 1, mode="reflect", reflect_type="odd")
    p = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
    return (p[:, :-2] + 2 * p[:, 1:-1] + p[:, 2:]) / 4


def widen(z):
    """Each point takes the highest of itself and its neighbours."""
    p = np.pad(z, 1, mode="edge")
    p = np.maximum(np.maximum(p[:-2], p[1:-1]), p[2:])
    return np.maximum(np.maximum(p[:, :-2], p[:, 1:-1]), p[:, 2:])


def turn(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s], [s, c]])


class Pile:
    """What lies on the table, as a height map."""

    def __init__(self, w, h, res=0.002):
        self.w, self.h, self.res = w, h, res
        x, y = np.arange(-w / 2, w / 2, res), np.arange(-h / 2, h / 2, res)
        self.X, self.Y = np.meshgrid(x, y)
        self.H = np.zeros_like(self.X)

    def under(self, P):
        """Height of the pile at points (x, y); zero off the map."""
        u, v = (P[..., 0] + self.w / 2) / self.res, (P[..., 1] + self.h / 2) / self.res
        return bilinear(self.H, u, v, 0.0)

    def lay(self, sheet, at, angle, z, thick, gap=0.0001, ceiling=None, passes=24):
        """Put a page down at `at`, turned by angle, with its own shape z, draped over the pile. Returns its top surface
        (points in the world) and adds it to the pile. ceiling(P) may push it down, as a stone does."""
        P = sheet.flat @ turn(angle).T + np.asarray(at)
        floor = self.under(P) + gap + thick
        soft = floor  # paper rides over an edge or a corner in a wide curve, it does not tent on it
        for _ in range(3):
            soft = widen(soft)
        for _ in range(8):
            soft = blur(soft)
        z = np.maximum(z + floor.min(), np.maximum(soft, floor))
        top = ceiling(P) if ceiling else None
        for k in range(passes + 1):
            if k:
                z = np.maximum(blur(z), soft)
            if top is not None:
                z = np.minimum(z, top)
            z = np.maximum(z, floor)
        Q = (np.stack([self.X - at[0], self.Y - at[1]], -1) @ turn(angle)) + np.array([sheet.w, sheet.h]) / 2
        here = bilinear(z, Q[..., 0] / sheet.w * sheet.nx, Q[..., 1] / sheet.h * sheet.ny, -1.0)
        self.H = np.maximum(self.H, here)
        return np.concatenate([P, z[..., None]], -1)


def bilinear(a, u, v, outside):
    ny, nx = a.shape
    ok = (u >= 0) & (v >= 0) & (u <= nx - 1) & (v <= ny - 1)
    i, j = np.clip(u.astype(int), 0, nx - 2), np.clip(v.astype(int), 0, ny - 2)
    fu, fv = np.clip(u - i, 0, 1), np.clip(v - j, 0, 1)
    out = (a[j, i] * (1 - fu) + a[j, i + 1] * fu) * (1 - fv) + (a[j + 1, i] * (1 - fu) + a[j + 1, i + 1] * fu) * fv
    return np.where(ok, out, outside)


def roll(flat, heading, slope):
    """Bend a flat sheet along heading (an angle in its own plane) without stretching it.

    slope(s) gives the angle of the paper, in radians, at each distance s (0..1) from the upwind corner to the far one:
    0 lies flat, positive climbs back towards the upwind end. The far corner stays where it was. Returns x, y, z."""
    d = np.array([math.cos(heading), math.sin(heading)])
    e = np.array([-d[1], d[0]])
    s = flat @ d
    lo, hi = s.min(), s.max()
    q = np.linspace(0, 1, 400)
    a = slope(q)
    dx, dz = np.cos(a), np.sin(a)
    back = lambda f: np.r_[np.cumsum((((f[1:] + f[:-1]) / 2)[::-1]))[::-1], 0] * (hi - lo) / (len(q) - 1)
    k = (s - lo) / (hi - lo)
    along = hi - np.interp(k, q, back(dx))
    up = np.interp(k, q, back(dz))
    return np.concatenate([along[..., None] * d + (flat @ e)[..., None] * e, up[..., None]], -1)


def spin(points, centre, axis, angle):
    """Turn points around an axis through centre."""
    axis = np.asarray(axis, float) / np.linalg.norm(axis)
    p = points - centre
    c, s = math.cos(angle), math.sin(angle)
    return centre + p * c + np.cross(axis, p) * s + (p @ axis)[..., None] * axis * (1 - c)
