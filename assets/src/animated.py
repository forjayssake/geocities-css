"""Animated GIFs."""

import colorsys
import math
import random

from PIL import Image

from gclib import (C, asset, canvas, draw, fire_frames, paint_fire, px,
                   text, text_center, text_mask, text_width)

YELLOW = "#ffd800"
BLACK = "#000"


@asset("under-construction", "gif", "Under construction", "animated")
def under_construction():
    frames = []
    for lit in (0, 1):
        im = canvas(100, 50)
        d = draw(im)
        for x in (14, 82):
            d.rectangle([x, 40, x + 3, 49], fill=C("#808080"))
        for i, x in enumerate((11, 83)):
            on = i == lit
            d.rectangle([x + 2, 5, x + 3, 8], fill=C("#404040"))
            d.ellipse([x, 0, x + 5, 5], fill=C("#ffb000" if on else "#804000"),
                      outline=C(BLACK))
            if on:
                px(im, x + 2, 1, "#ffffc0")
        d.rectangle([0, 8, 99, 41], fill=C(YELLOW), outline=C(BLACK))
        for y in range(34, 41):
            for x in range(1, 99):
                if ((x + y) // 4) % 2 == 0:
                    px(im, x, y, BLACK)
        d.line([1, 33, 98, 33], fill=C(BLACK))
        text_center(im, 12, "UNDER", BLACK)
        text_center(im, 22, "CONSTRUCTION", BLACK)
        frames.append(im)
    return frames, 450


@asset("construction-worker", "gif", "Construction worker digging", "animated")
def construction_worker():
    skin, vest, jeans = "#f5c08a", "#ff7f00", "#1f3fbf"
    dirt, wood, steel = "#8b5a2b", "#a0692e", "#a0a0a0"
    # (hand, blade) positions through one dig.
    poses = [((21, 22), (25, 29)), ((20, 19), (26, 24)),
             ((18, 15), (25, 10)), ((20, 19), (26, 24))]
    frames = []
    for k, (hand, tip) in enumerate(poses):
        im = canvas(32, 32)
        d = draw(im)
        d.ellipse([23, 27, 33, 36], fill=C(dirt))
        d.line([0, 31, 31, 31], fill=C(dirt))
        d.line([12, 20, 9, 29], fill=C(jeans), width=2)
        d.line([12, 20, 15, 29], fill=C(jeans), width=2)
        d.rectangle([7, 29, 10, 30], fill=C("#402000"))
        d.rectangle([14, 29, 17, 30], fill=C("#402000"))
        d.rectangle([10, 11, 14, 20], fill=C(vest))
        d.line([10, 15, 14, 15], fill=C("#ffff80"))
        d.ellipse([9, 4, 15, 10], fill=C(skin))
        px(im, 13, 7, BLACK)
        d.pieslice([8, 1, 16, 9], 180, 360, fill=C(YELLOW))
        d.line([7, 5, 17, 5], fill=C(YELLOW))
        dx, dy = tip[0] - hand[0], tip[1] - hand[1]
        n = math.hypot(dx, dy)
        back = (round(hand[0] - dx / n * 6), round(hand[1] - dy / n * 6))
        d.line([back, tip], fill=C(wood))
        d.ellipse([tip[0] - 2, tip[1] - 2, tip[0] + 2, tip[1] + 2], fill=C(steel))
        if k == 2:
            d.ellipse([tip[0] - 1, tip[1] - 3, tip[0] + 2, tip[1]], fill=C(dirt))
        d.line([13, 13, hand[0], hand[1]], fill=C(skin), width=2)
        frames.append(im)
    return frames, 220


def _envelope(front):
    im = canvas(24, 16)
    d = draw(im)
    d.rectangle([0, 0, 23, 15], fill=C("#fff"), outline=C(BLACK))
    d.line([1, 14, 22, 14], fill=C("#c0c0c0"))
    if front:
        d.rectangle([18, 2, 21, 6], fill=C("#d00000"))
        px(im, 19, 3, "#ffff80")
        d.line([6, 9, 16, 9], fill=C("#000080"))
        d.line([6, 11, 13, 11], fill=C("#000080"))
    else:
        d.line([0, 0, 11, 8], fill=C(BLACK))
        d.line([23, 0, 12, 8], fill=C(BLACK))
        d.ellipse([10, 7, 13, 10], fill=C("#c00000"))
    return im


@asset("email", "gif", "E-mail me", "animated")
def email():
    front, back = _envelope(True), _envelope(False)
    frames = []
    for k in range(12):
        s = math.cos(2 * math.pi * k / 12)
        w = max(1, round(24 * abs(s)))
        side = (front if s >= 0 else back).resize((w, 16), Image.NEAREST)
        im = canvas(26, 18)
        im.alpha_composite(side, ((26 - w) // 2, 1))
        frames.append(im)
    return frames, 80


def _mailbox(flag_up, letter):
    im = canvas(26, 26)
    d = draw(im)
    d.rectangle([10, 15, 13, 25], fill=C("#8b5a2b"))
    d.rounded_rectangle([3, 2, 20, 15], radius=6, fill=C("#2050c0"),
                        outline=C(BLACK), corners=(True, True, False, False))
    d.rectangle([4, 4, 5, 14], fill=C("#103080"))
    d.line([7, 4, 17, 4], fill=C("#6090ff"))
    if flag_up:
        d.line([20, 9, 20, 1], fill=C("#d00000"), width=2)
        d.rectangle([21, 1, 24, 4], fill=C("#ff2020"))
    else:
        d.rectangle([20, 9, 25, 10], fill=C("#d00000"))
    if letter:
        d.rectangle([0, 7, 5, 11], fill=C("#fff"), outline=C(BLACK))
    return im


@asset("mailbox", "gif", "Mailbox", "animated")
def mailbox():
    return [_mailbox(False, False), _mailbox(True, True)], 600


@asset("new", "gif", "New!", "animated")
def new():
    w = text_width("NEW!") + 4
    frames = []
    for bg, fg in (("#c00", "#ff0"), ("#ff0", "#c00")):
        im = canvas(w, 11, bg)
        text(im, 2, 2, "NEW!", fg)
        frames.append(im)
    return frames, 500


@asset("hr-rainbow", "gif", "", "divider")
def hr_rainbow():
    colors = [tuple(round(v * 255) for v in colorsys.hsv_to_rgb(h / 32, 1, 1))
              for h in range(32)]
    frames = []
    for t in range(8):
        im = canvas(64, 4)
        for x in range(64):
            for y in range(4):
                px(im, x, y, colors[(x // 2 + t * 4) % 32])
        frames.append(im)
    return frames, 100


@asset("hr-flames", "gif", "", "divider")
def hr_flames():
    frames = []
    for levels in fire_frames(32, 16, 10, seed=3, decay=2):
        im = canvas(32, 16)
        paint_fire(im, levels, cutoff=5)
        frames.append(im)
    return frames, 80


@asset("hr-construction", "gif", "", "divider")
def hr_construction():
    frames = []
    for t in range(4):
        im = canvas(16, 6)
        for y in range(6):
            for x in range(16):
                px(im, x, y, BLACK if ((x + y + t * 2) // 4) % 2 == 0 else YELLOW)
        frames.append(im)
    return frames, 120


@asset("fire", "gif", "Fire", "animated")
def fire():
    def source(x):
        return 15 if 7 <= x <= 16 else max(0, 15 - (6 - x if x < 7 else x - 16) * 3)

    frames = []
    for levels in fire_frames(24, 32, 10, seed=9, decay=0.4, source=source, wrap=False):
        im = canvas(24, 32)
        paint_fire(im, levels, cutoff=6)
        frames.append(im)
    return frames, 80


@asset("globe", "gif", "Spinning globe", "animated")
def globe():
    rnd = random.Random(7)
    tw, th = 64, 32
    land = [[False] * tw for _ in range(th)]
    for _ in range(14):
        cx, cy = rnd.randrange(tw), rnd.randrange(5, th - 5)
        rx, ry = rnd.randint(3, 9), rnd.randint(2, 6)
        for y in range(th):
            for x in range(tw):
                dx = min(abs(x - cx), tw - abs(x - cx))
                if (dx / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                    land[y][x] = True
    ocean = ["#00205f", "#0040a0", "#2070d0"]
    green = ["#105010", "#208020", "#40b040"]
    ice = ["#8090a0", "#c0d0e0", "#fff"]
    lx, ly, lz = -0.5, -0.5, 0.7
    ln = math.sqrt(lx * lx + ly * ly + lz * lz)
    size, r = 32, 15
    frames = []
    for k in range(16):
        im = canvas(size, size)
        for y in range(size):
            for x in range(size):
                nx, ny = (x + 0.5 - size / 2) / r, (y + 0.5 - size / 2) / r
                rr = nx * nx + ny * ny
                if rr > 1:
                    continue
                nz = math.sqrt(1 - rr)
                lat = math.asin(-ny)
                lon = math.atan2(nx, nz)
                u = (lon / (2 * math.pi) + k / 16) % 1
                v = 0.5 - lat / math.pi
                tx, ty = int(u * tw) % tw, min(th - 1, int(v * th))
                b = (nx * lx + ny * ly + nz * lz) / ln
                shade = 0 if b < 0.15 else 1 if b < 0.6 else 2
                if abs(lat) > 1.2:
                    color = ice[shade]
                elif land[ty][tx]:
                    color = green[shade]
                else:
                    color = ocean[shade]
                px(im, x, y, color)
        frames.append(im)
    return frames, 100


@asset("ufo", "gif", "Flying saucer", "animated")
def ufo():
    lights = ["#ff2020", "#ffff20", "#20ff20"]
    frames = []
    for k in range(6):
        im = canvas(32, 20)
        d = draw(im)
        y0 = 3 + (0, 0, 1, 1, 1, 0)[k]
        d.ellipse([10, y0, 21, y0 + 9], fill=C("#80e0ff"), outline=C("#004060"))
        px(im, 13, y0 + 2, "#fff")
        px(im, 14, y0 + 2, "#fff")
        d.ellipse([1, y0 + 5, 30, y0 + 12], fill=C("#b0b0b0"), outline=C("#404040"))
        d.line([4, y0 + 10, 27, y0 + 10], fill=C("#707070"))
        for i, x in enumerate(range(5, 27, 5)):
            d.rectangle([x, y0 + 8, x + 1, y0 + 8], fill=C(lights[(i + k) % 3]))
        frames.append(im)
    return frames, 120


@asset("sparkle", "gif", "Sparkle", "animated")
def sparkle():
    frames = []
    for s in (1, 2, 4, 6, 4, 2):
        im = canvas(15, 15)
        c = 7
        for i in range(-s, s + 1):
            a = abs(i)
            color = "#fff" if a == 0 else "#ffffa0" if a < s / 2 else "#ffd800"
            px(im, c + i, c, color)
            px(im, c, c + i, color)
        if s >= 4:
            for dx, dy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
                px(im, c + dx, c + dy, "#ffffa0")
        frames.append(im)
    return frames, 90


@asset("arrow", "gif", "Arrow pointing right", "animated")
def arrow():
    frames = []
    for off in (0, 1, 2, 3, 2, 1):
        im = canvas(24, 15)
        d = draw(im)
        pts = [(0, 5), (12, 5), (12, 1), (19, 7), (12, 13), (12, 9), (0, 9)]
        d.polygon([(x + off, y) for x, y in pts], fill=C("#e00000"), outline=C(BLACK))
        frames.append(im)
    return frames, 90


@asset("welcome", "gif", "Welcome to my homepage!", "animated")
def welcome():
    msg = "WELCOME TO MY HOMEPAGE!"
    lit = text_mask(msg)
    tw = text_width(msg)
    cols, rows = 48, 9
    frames = []
    for k in range(tw + cols):
        im = canvas(cols * 2 + 4, rows * 2 + 4, "#202020")
        d = draw(im)
        d.rectangle([1, 1, cols * 2 + 2, rows * 2 + 2], fill=C(BLACK))
        for cy in range(rows):
            for cx in range(cols):
                on = (k + cx - cols, cy - 1) in lit
                x, y = 2 + cx * 2, 2 + cy * 2
                color = "#ff3030" if on else "#3a0808"
                px(im, x, y, color)
                if on:
                    px(im, x + 1, y, "#c02020")
                    px(im, x, y + 1, "#c02020")
        frames.append(im)
    # Start with the message already in view, so the first frame (which some
    # viewers show before animating) is readable. It is also the still.
    return frames[cols:] + frames[:cols], 50
