"""Shared helpers for drawing the image assets.

Images are drawn on RGBA canvases at their real pixel size, then written as
GIFs with one shared palette and index 0 as the transparent color. After
writing, every GIF is read back and compared with what was drawn.
"""

import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageSequence

from font import HEIGHT, glyph

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "assets"

# Every asset registers itself here with the @asset decorator.
REGISTRY = []


def asset(name, folder, alt, kind, still=0):
    """Register a function that draws one asset.

    The function returns an Image, a list of frames, or (frames, durations),
    where durations is milliseconds per frame (one number or a list).
    still is the frame used for the reduced-motion version.
    """

    def register(fn):
        REGISTRY.append(
            {"name": name, "folder": folder, "alt": alt, "kind": kind,
             "still": still, "draw": fn}
        )
        return fn

    return register


# Colors -------------------------------------------------------------------

def rgb(c):
    if isinstance(c, str):
        c = c.lstrip("#")
        if len(c) == 3:
            c = "".join(ch * 2 for ch in c)
        return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
    return tuple(c[:3])


def C(c):
    """An opaque RGBA tuple, for ImageDraw fills."""
    return rgb(c) + (255,)


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


# Drawing ------------------------------------------------------------------

def canvas(w, h, bg=None):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0) if bg is None else C(bg))


def draw(img):
    return ImageDraw.Draw(img)


def px(img, x, y, color, wrap=False):
    w, h = img.size
    if wrap:
        x, y = x % w, y % h
    elif not (0 <= x < w and 0 <= y < h):
        return
    img.putpixel((x, y), C(color))


def sprite(img, x, y, rows, colors, wrap=False):
    """Draw ASCII art. colors maps each character to a color; others are
    left transparent."""
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if colors.get(ch) is not None:
                px(img, x + i, y + j, colors[ch], wrap)


def vgrad(img, box, top, bottom, steps=8):
    """Fill a box with a vertical gradient in a few flat bands, as 256-color
    art of the time did."""
    x0, y0, x1, y1 = box
    h = y1 - y0 + 1
    d = draw(img)
    for y in range(y0, y1 + 1):
        band = min(steps - 1, (y - y0) * steps // h)
        d.line([x0, y, x1, y], fill=C(mix(top, bottom, band / max(1, steps - 1))))


def text_width(s, scale=1):
    if not s:
        return 0
    return (sum(len(glyph(ch)[0]) + 1 for ch in s) - 1) * scale


def text(img, x, y, s, color, scale=1, shadow=None):
    if shadow:
        text(img, x + scale, y + scale, s, shadow, scale)
    for ch in s:
        g = glyph(ch)
        for j, row in enumerate(g):
            for i, bit in enumerate(row):
                if bit == "#":
                    for dy in range(scale):
                        for dx in range(scale):
                            px(img, x + i * scale + dx, y + j * scale + dy, color)
        x += (len(g[0]) + 1) * scale


def text_center(img, y, s, color, scale=1, shadow=None, x0=0, w=None):
    w = img.size[0] - x0 if w is None else w
    text(img, x0 + (w - text_width(s, scale)) // 2, y, s, color, scale, shadow)


def text_mask(s, scale=1):
    """The lit pixels of a line of text, as a set of (x, y)."""
    img = canvas(max(1, text_width(s, scale)), HEIGHT * scale)
    text(img, 0, 0, s, "#fff", scale)
    w, h = img.size
    return {(x, y) for y in range(h) for x in range(w) if img.getpixel((x, y))[3]}


# Fire ---------------------------------------------------------------------

# Black to white through red, orange and yellow. Level 0 is transparent.
FIRE = [None, "#1f0707", "#2f0f07", "#470f07", "#571707", "#771f07",
        "#8f2707", "#9f2f07", "#af3f07", "#c74707", "#df5707", "#df6f0f",
        "#cf8f17", "#efb73f", "#ffdf6f", "#ffffbf"]


def fire_frames(w, h, count, seed, decay=1, source=None, wrap=True, warmup=60):
    """A simple spreading-fire simulation. Returns `count` grids of heat
    levels 0-15, each h rows by w columns. The hidden bottom row is the
    heat source; source(x) gives its level (15 by default). Each row up
    cools by 0 to `decay` levels; a decay below 1 is instead the chance of
    cooling by one level, for taller flames."""
    rnd = random.Random(seed)
    grid = [[0] * w for _ in range(h + 1)]
    for x in range(w):
        grid[h][x] = 15 if source is None else source(x)

    def step():
        for y in range(1, h + 1):
            for x in range(w):
                r = rnd.randint(0, 2)
                dst = x - r + 1
                if wrap:
                    dst %= w
                elif not 0 <= dst < w:
                    continue
                if decay < 1:
                    cool = 1 if rnd.random() < decay else 0
                else:
                    cool = rnd.randint(0, decay)
                grid[y - 1][dst] = max(0, grid[y][x] - cool)

    for _ in range(warmup):
        step()
    out = []
    for _ in range(count):
        step()
        out.append([row[:] for row in grid[:h]])
    return out


def paint_fire(img, levels, ox=0, oy=0, bg=None, cutoff=0):
    """Draw heat levels. Levels at or below cutoff are left as bg (or
    transparent), which drops the dim embers that look like specks of dirt
    on a light page."""
    for y, row in enumerate(levels):
        for x, lv in enumerate(row):
            color = (FIRE[lv] if lv > cutoff else None) or bg
            if color:
                px(img, ox + x, oy + y, color)


# Writing GIFs -------------------------------------------------------------

TRANSPARENT_KEY = (255, 0, 255)


def _palettize(frames):
    data = [list(f.get_flattened_data()) for f in frames]
    transparent = any(p[3] < 128 for d in data for p in d)
    colors = sorted({p[:3] for d in data for p in d if p[3] >= 128})
    limit = 255 if transparent else 256
    mapping = {c: c for c in colors}
    if len(colors) > limit:
        sample = Image.new("RGB", (len(colors), 1))
        sample.putdata(colors)
        q = sample.quantize(limit, method=Image.Quantize.MEDIANCUT,
                            dither=Image.Dither.NONE)
        pal = q.getpalette()
        mapping = {c: tuple(pal[i * 3:i * 3 + 3]) for c, i in zip(colors, q.get_flattened_data())}
        colors = sorted(set(mapping.values()))
    offset = 1 if transparent else 0
    index = {c: i + offset for i, c in enumerate(colors)}
    flat = (list(TRANSPARENT_KEY) if transparent else []) + [v for c in colors for v in c]
    out = []
    for f, d in zip(frames, data):
        p = Image.new("P", f.size)
        p.putdata([0 if q[3] < 128 else index[mapping[q[:3]]] for q in d])
        p.putpalette(flat)
        out.append(p)
    return out, transparent, mapping


def _dedupe(frames, durations):
    """Merge identical consecutive frames, adding up their durations. The GIF
    writer would do this anyway; doing it here keeps the check exact."""
    out_f, out_d = [frames[0]], [durations[0]]
    for f, d in zip(frames[1:], durations[1:]):
        if f.tobytes() == out_f[-1].tobytes():
            out_d[-1] += d
        else:
            out_f.append(f)
            out_d.append(d)
    return out_f, out_d


def save(path, frames, durations=100):
    """Write one GIF and check it. Returns (frame count, total ms)."""
    if isinstance(frames, Image.Image):
        frames = [frames]
    if not isinstance(durations, list):
        durations = [durations] * len(frames)
    frames, durations = _dedupe(frames, durations)
    pal, transparent, mapping = _palettize(frames)
    path.parent.mkdir(parents=True, exist_ok=True)
    kw = {"optimize": False}
    if transparent:
        kw["transparency"] = 0
    if len(pal) == 1:
        pal[0].save(path, **kw)
    else:
        # Opaque animations keep each frame and store only what changes;
        # transparent ones clear each frame first so nothing shows through.
        pal[0].save(path, save_all=True, append_images=pal[1:],
                    duration=durations, loop=0,
                    disposal=2 if transparent else 1, **kw)
    _verify(path, frames, mapping)
    return len(frames), sum(durations) if len(frames) > 1 else 0


def _verify(path, frames, mapping):
    with Image.open(path) as im:
        got = [f.convert("RGBA") for f in ImageSequence.Iterator(im)]
    if len(got) != len(frames):
        raise AssertionError(f"{path.name}: wrote {len(frames)} frames, read {len(got)}")
    for n, (want, have) in enumerate(zip(frames, got)):
        for a, b in zip(want.get_flattened_data(), have.get_flattened_data()):
            if a[3] < 128:
                ok = b[3] < 128
            else:
                ok = b[3] >= 128 and b[:3] == mapping[a[:3]]
            if not ok:
                raise AssertionError(f"{path.name}: frame {n} differs after saving")
