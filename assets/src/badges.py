"""88x31 badges."""

from gclib import C, asset, canvas, draw, mix, px, text_center, vgrad

W, H = 88, 31


def badge(lines, top, bottom, fg, border="#000", shadow=None, icon=None,
          icon_w=0):
    im = canvas(W, H)
    vgrad(im, (0, 0, W - 1, H - 1), top, bottom)
    d = draw(im)
    d.rectangle([0, 0, W - 1, H - 1], outline=C(border))
    d.line([1, 1, W - 2, 1], fill=C(mix(top, "#fff", 0.5)))
    d.line([1, 1, 1, H - 2], fill=C(mix(top, "#fff", 0.5)))
    x0 = 2 + icon_w
    width = W - x0 - 2
    block = len(lines) * 7 + (len(lines) - 1) * 3
    y = (H - block) // 2
    for line in lines:
        text_center(im, y, line, fg, shadow=shadow, x0=x0, w=width)
        y += 10
    if icon:
        icon(im)
    return im


def notepad_icon(im):
    d = draw(im)
    d.rectangle([4, 5, 15, 25], fill=C("#fff"), outline=C("#000"))
    for y in range(9, 24, 3):
        d.line([6, y, 13, y], fill=C("#6080ff"))
    d.line([7, 6, 7, 24], fill=C("#ff6060"))
    for x in range(5, 15, 3):
        px(im, x, 4, "#808080")


def envelope_icon(im):
    d = draw(im)
    d.rectangle([4, 10, 19, 20], fill=C("#fff"), outline=C("#000"))
    d.line([4, 10, 11, 16], fill=C("#000"))
    d.line([19, 10, 12, 16], fill=C("#000"))


def ring_icon(im):
    d = draw(im)
    d.ellipse([4, 8, 14, 22], outline=C("#ffd700"), width=2)
    d.ellipse([10, 8, 20, 22], outline=C("#fff"), width=2)


BADGES = [
    ("badge-any-browser", "Best viewed with any browser",
     dict(lines=["VIEWED WITH", "ANY BROWSER"], top="#f0f0f0", bottom="#a0a0a0",
          fg="#000080", shadow="#fff")),
    ("badge-notepad", "Made with Notepad",
     dict(lines=["MADE WITH", "NOTEPAD"], top="#fff", bottom="#c0c0c0", fg="#000",
          icon=notepad_icon, icon_w=16)),
    ("badge-800x600", "Best viewed at 800x600",
     dict(lines=["BEST AT", "800X600"], top="#1084d0", bottom="#000080",
          fg="#fff", shadow="#000")),
    ("badge-html", "Hand-coded HTML 3.2",
     dict(lines=["<HTML 3.2>", "HAND CODED"], top="#000", bottom="#000",
          fg="#33ff33", border="#33ff33")),
    ("badge-guestbook", "Sign my guestbook",
     dict(lines=["SIGN MY", "GUESTBOOK!"], top="#fff6b0", bottom="#e0a000",
          fg="#400000", border="#6b4a00")),
    ("badge-webring", "Webring member",
     dict(lines=["WEBRING", "MEMBER"], top="#ff6060", bottom="#a00000", fg="#fff",
          shadow="#400000", border="#400000", icon=ring_icon, icon_w=18)),
    ("badge-email", "E-mail me",
     dict(lines=["E-MAIL", "ME!"], top="#c0ffc0", bottom="#30a030", fg="#002000",
          icon=envelope_icon, icon_w=20)),
    ("badge-y2k", "Y2K compliant",
     dict(lines=["Y2K", "COMPLIANT"], top="#303030", bottom="#000", fg="#ffd800",
          border="#ffd800")),
    ("badge-no-frames", "No frames, ever!",
     dict(lines=["NO FRAMES", "EVER!"], top="#c080ff", bottom="#500080", fg="#fff",
          shadow="#200030")),
    ("badge-remembering-gc", "Made with remembering-gc",
     dict(lines=["MADE WITH", "REMEMBERING-GC"], top="#a0ffff", bottom="#008080",
          fg="#002020")),
]

for _name, _alt, _opts in BADGES:
    asset(_name, "img", _alt, "badge")(lambda o=_opts: badge(**o))
