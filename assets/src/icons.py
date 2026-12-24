"""Bullets, award plaques and counter digits."""

import math

from backgrounds import STAR_9
from gclib import C, asset, canvas, draw, px, sprite, text, text_center, vgrad

BALLS = {
    "red": ("#600000", "#c00000", "#ff5050"),
    "blue": ("#000060", "#0030d0", "#5090ff"),
    "green": ("#004000", "#00a000", "#60e060"),
    "gold": ("#704000", "#d0a000", "#ffe060"),
    "purple": ("#300050", "#8020c0", "#c080ff"),
}


def ball(dark, mid, light, size=13):
    im = canvas(size, size)
    r = size / 2
    lx, ly, lz = -0.5, -0.6, 0.62
    ln = math.sqrt(lx * lx + ly * ly + lz * lz)
    for y in range(size):
        for x in range(size):
            dx, dy = (x + 0.5 - r) / r, (y + 0.5 - r) / r
            if dx * dx + dy * dy > 1:
                continue
            nz = math.sqrt(1 - dx * dx - dy * dy)
            b = (dx * lx + dy * ly + nz * lz) / ln
            color = "#fff" if b > 0.96 else light if b > 0.75 else mid if b > 0.3 else dark
            px(im, x, y, color)
    return im


for _color, _shades in BALLS.items():
    asset(f"bullet-{_color}", "img", "", "bullet")(lambda s=_shades: ball(*s))


@asset("bullet-star", "img", "", "bullet")
def bullet_star():
    im = canvas(11, 11)
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)):
        sprite(im, dx, dy, STAR_9, {"#": "#a05000"})
    sprite(im, 1, 1, STAR_9, {"#": "#ffd800"})
    return im


@asset("bullet-arrow", "img", "", "bullet")
def bullet_arrow():
    im = canvas(10, 11)
    draw(im).polygon([(1, 0), (8, 5), (1, 10)], fill=C("#e00000"), outline=C("#000"))
    return im


def award(lines, ribbon):
    im = canvas(72, 84)
    d = draw(im)
    left = [(20, 40), (32, 46), (24, 82), (18, 74), (12, 80)]
    for poly in (left, [(71 - x, y) for x, y in left]):
        d.polygon(poly, fill=C(ribbon), outline=C("#000"))
    d.ellipse([6, 2, 65, 61], fill=C("#a07000"), outline=C("#000"))
    d.ellipse([9, 5, 62, 58], fill=C("#ffd700"))
    d.ellipse([13, 9, 58, 54], outline=C("#c08a00"))
    d.arc([9, 5, 62, 58], 200, 290, fill=C("#fff6b0"), width=2)
    heights = sum(7 * s for _, s in lines) + 3 * (len(lines) - 1)
    y = 32 - heights // 2
    for line, scale in lines:
        text_center(im, y, line, "#5a3a00", scale=scale, x0=13, w=46)
        y += 7 * scale + 3
    return im


@asset("award-cool-site", "img", "Cool Site award", "award")
def award_cool():
    return award([("COOL", 2), ("SITE", 2), ("AWARD", 1)], "#2040c0")


@asset("award-top-5", "img", "Top 5% of the web award", "award")
def award_top():
    return award([("TOP", 2), ("5%", 2), ("SITES", 1)], "#c02020")


@asset("counter-digits", "img", "Hit counter digits 0 to 9", "misc")
def counter_digits():
    im = canvas(120, 16)
    for n in range(10):
        x = n * 12
        vgrad(im, (x, 0, x + 11, 7), "#505050", "#101010", steps=4)
        vgrad(im, (x, 8, x + 11, 15), "#000", "#404040", steps=4)
        draw(im).line([x, 8, x + 11, 8], fill=C("#000"))
        text(im, x + 1, 1, str(n), "#fff", scale=2)
    return im
