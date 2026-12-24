"""Tiled page backgrounds. Every tile repeats without a visible seam."""

import random

from gclib import asset, canvas, fire_frames, paint_fire, px, sprite

STAR_9 = [
    "....#....",
    "....#....",
    "...###...",
    "#########",
    ".#######.",
    "..#####..",
    "..##.##..",
    ".##...##.",
    ".#.....#.",
]

HEART_7 = [
    ".##.##.",
    "#######",
    "#######",
    ".#####.",
    "..###..",
    "...#...",
]


@asset("bg-stars", "img", "", "background")
def stars():
    rnd = random.Random(51)
    im = canvas(96, 96, "#000")
    for _ in range(90):
        px(im, rnd.randrange(96), rnd.randrange(96),
           rnd.choice(["#fff", "#c0c0c0", "#808080", "#a0c0ff", "#ffffa0"]))
    for _ in range(6):
        x, y = rnd.randrange(96), rnd.randrange(96)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            px(im, x + dx, y + dy, "#8080a0", wrap=True)
        px(im, x, y, "#fff", wrap=True)
    return im


@asset("bg-gold-stars", "img", "", "background")
def gold_stars():
    # The stars are a darker gold than the theme's headings and links, so
    # they stay behind the text instead of competing with it.
    im = canvas(96, 96, "#6a0000")
    for x, y in ((14, 14), (62, 38), (26, 70)):
        sprite(im, x, y, STAR_9, {"#": "#a87a10"})
    for x, y in ((70, 8), (8, 50), (80, 84), (48, 60)):
        px(im, x, y, "#a87a10")
    return im


@asset("bg-circuit", "img", "", "background")
def circuit():
    rnd = random.Random(12)
    im = canvas(64, 64, "#0b4f2a")
    trace, pad, hole = "#2e9b5f", "#d4af37", "#0b4f2a"
    for _ in range(14):
        x, y = rnd.randrange(8) * 8, rnd.randrange(8) * 8
        ends = [(x, y)]
        for _ in range(rnd.randint(2, 5)):
            dx, dy = rnd.choice([(1, 0), (-1, 0), (0, 1), (0, -1)])
            for _ in range(8):
                x, y = x + dx, y + dy
                px(im, x, y, trace, wrap=True)
        ends.append((x, y))
        for ex, ey in ends:
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    px(im, ex + i, ey + j, pad, wrap=True)
            px(im, ex, ey, hole, wrap=True)
    # A chip with legs.
    for x in range(20, 36):
        for y in range(26, 36):
            px(im, x, y, "#111")
    for x in range(21, 36, 3):
        px(im, x, 25, "#c0c0c0")
        px(im, x, 36, "#c0c0c0")
    px(im, 21, 27, "#555")
    return im


@asset("bg-gingham", "img", "", "background")
def gingham():
    im = canvas(16, 16)
    for y in range(16):
        for x in range(16):
            a, b = (x // 4) % 2, (y // 4) % 2
            px(im, x, y, "#cc2233" if a and b else "#f08898" if a or b else "#fff")
    return im


@asset("bg-hearts", "img", "", "background")
def hearts():
    im = canvas(32, 32, "#ffe0ec")
    for x, y in ((4, 5), (20, 21)):
        sprite(im, x, y, HEART_7, {"#": "#e0306f"})
    return im


@asset("bg-sparkles", "img", "", "background")
def sparkles():
    rnd = random.Random(88)
    im = canvas(48, 48, "#ffd0ea")
    colors = ["#ff40b0", "#30b0ff", "#fff", "#b040ff"]
    for _ in range(7):
        x, y, c = rnd.randrange(48), rnd.randrange(48), rnd.choice(colors)
        for i in (-2, -1, 1, 2):
            px(im, x + i, y, c, wrap=True)
            px(im, x, y + i, c, wrap=True)
        px(im, x, y, "#fff", wrap=True)
    for _ in range(10):
        px(im, rnd.randrange(48), rnd.randrange(48), rnd.choice(colors))
    return im


@asset("bg-clouds", "img", "", "background")
def clouds():
    w, h = 96, 64
    im = canvas(w, h, "#7ec0ee")
    puffs = []
    for cx, cy, s in ((24, 20, 1.0), (72, 48, 0.8)):
        for ox, oy, r in ((-10, 2, 7), (0, -3, 9), (10, 1, 7), (18, 4, 5), (-17, 5, 4)):
            puffs.append((cx + ox * s, cy + oy * s, r * s))

    def inside(x, y):
        for cx, cy, r in puffs:
            dx = min(abs(x - cx), w - abs(x - cx))
            dy = min(abs(y - cy), h - abs(y - cy))
            if dx * dx + dy * dy <= r * r:
                return True
        return False

    for y in range(h):
        for x in range(w):
            if inside(x, y):
                px(im, x, y, "#fff" if inside(x, y + 2) else "#dbe6f0")
    return im


@asset("bg-parchment", "img", "", "background")
def parchment():
    rnd = random.Random(4)
    im = canvas(64, 64, "#f1e3c0")
    for y in range(64):
        for x in range(64):
            r = rnd.random()
            if r < 0.06:
                px(im, x, y, "#dcc596")
            elif r < 0.3:
                px(im, x, y, "#e8d6ac")
            elif r < 0.4:
                px(im, x, y, "#f8ecd2")
    return im


@asset("bg-flames", "img", "", "background")
def flames():
    im = canvas(64, 64, "#000")
    levels = fire_frames(64, 40, 1, seed=21, decay=1)[0]
    paint_fire(im, levels, oy=24, bg="#000")
    return im
