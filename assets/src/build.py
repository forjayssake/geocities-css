"""Draws every image asset and writes:

  assets/gif/*.gif          animated GIFs
  assets/gif/still/*.gif    one still frame of each, for reduced motion
  assets/img/*.gif          static images
  assets/manifest.json      size, frames and suggested alt text of each
  docs/assets.html          a contact sheet of everything

Run it with: npm run assets   (needs Python 3 and Pillow)
"""

import html
import json
import shutil
import sys

from gclib import ASSETS, REGISTRY, ROOT, save

import animated  # noqa: F401  (each module registers its assets)
import backgrounds  # noqa: F401
import badges  # noqa: F401
import icons  # noqa: F401

KINDS = [
    ("animated", "Animated"),
    ("divider", "Dividers"),
    ("background", "Backgrounds"),
    ("badge", "88x31 badges"),
    ("bullet", "Bullets"),
    ("award", "Awards"),
    ("misc", "Other"),
]


def main():
    for folder in ("gif", "img"):
        shutil.rmtree(ASSETS / folder, ignore_errors=True)

    manifest = []
    for a in REGISTRY:
        result = a["draw"]()
        frames, durations = result if isinstance(result, tuple) else (result, 100)
        if not isinstance(frames, list):
            frames = [frames]
        path = ASSETS / a["folder"] / f"{a['name']}.gif"
        count, total_ms = save(path, frames, durations)
        w, h = frames[0].size
        entry = {
            "name": a["name"],
            "file": path.relative_to(ROOT).as_posix(),
            "kind": a["kind"],
            "width": w,
            "height": h,
            "frames": count,
            "alt": a["alt"],
        }
        if count == 1:
            entry["colors"] = main_colors(frames[0])
        if count > 1:
            still = ASSETS / a["folder"] / "still" / f"{a['name']}.gif"
            save(still, frames[a["still"]])
            entry["still"] = still.relative_to(ROOT).as_posix()
            entry["loop_ms"] = total_ms
        manifest.append(entry)
        size = path.stat().st_size
        print(f"{entry['file']:<40} {w:>3}x{h:<3} {count:>3} frames {size / 1024:6.1f} kB")

    (ASSETS / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    write_contact_sheet(manifest)
    print(f"{len(manifest)} images")


def main_colors(img, threshold=0.02):
    """Colors covering at least `threshold` of an image, most common first.
    The contrast check uses these for background tiles."""
    pixels = [p for p in img.get_flattened_data() if p[3] >= 128]
    counts = {}
    for p in pixels:
        counts[p[:3]] = counts.get(p[:3], 0) + 1
    out = []
    for c, n in sorted(counts.items(), key=lambda kv: -kv[1]):
        share = n / len(pixels)
        if share >= threshold:
            out.append({"color": "#%02x%02x%02x" % c, "share": round(share, 3)})
    return out


def write_contact_sheet(manifest):
    esc = html.escape
    parts = []
    for kind, title in KINDS:
        items = [m for m in manifest if m["kind"] == kind]
        if not items:
            continue
        parts.append(f'    <h2 id="{kind}">{title}</h2>\n    <div class="sheet">')
        for m in items:
            src = "../" + m["file"]
            alt = m["alt"]
            alt_note = f"alt=&quot;{esc(alt)}&quot;" if alt else "decorative (alt=&quot;&quot;)"
            if kind == "background":
                preview = (f'<div class="tile" style="background-image: url({esc(src)})">'
                           f'</div>')
            else:
                preview = (
                    f'<img src="{esc(src)}" width="{m["width"]}" height="{m["height"]}" alt="">'
                    f'<img class="gc-pixelated" src="{esc(src)}" width="{m["width"] * 2}" '
                    f'height="{m["height"] * 2}" alt="">'
                )
                if m["kind"] == "divider":
                    preview = (f'<div class="strip" style="background-image: url({esc(src)}); '
                               f'height: {m["height"]}px"></div>')
            frames = f'{m["frames"]} frames, {m["loop_ms"]} ms' if m["frames"] > 1 else "still"
            parts.append(
                f'      <figure class="gc-box-inset">\n'
                f'        <div class="preview">{preview}</div>\n'
                f'        <figcaption><b>{esc(m["name"])}</b><br>'
                f'{m["width"]}x{m["height"]}, {frames}<br>{alt_note}</figcaption>\n'
                f'      </figure>'
            )
        parts.append("    </div>")
    body = "\n".join(parts)
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>remembering-gc: image assets</title>
  <link rel="stylesheet" href="../dist/geocities.css">
  <style>
    .sheet {{
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
      gap: 0.75rem;
    }}
    .sheet figure {{ margin: 0; }}
    .preview {{
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: end;
      min-height: 5rem;
      margin-bottom: 0.5rem;
    }}
    .tile {{ width: 100%; height: 8rem; background-repeat: repeat; }}
    .strip {{ width: 100%; background-repeat: repeat-x; }}
    figcaption {{ font-size: 0.85rem; overflow-wrap: anywhere; }}
  </style>
</head>
<body>
  <main class="gc-page gc-page-wide">
    <h1 class="gc-center">Image assets</h1>
    <p class="gc-center"><a href="../demo/index.html">Dave's Homepage</a> |
      <a href="../demo/components.html">Components</a></p>
    <p>
      All {len(manifest)} images were drawn for remembering-gc by the scripts in
      <code>assets/src/</code> and are in the public domain. Each one is shown at
      its real size and at double size. Every animated GIF has a still version
      in a <code>still/</code> folder next to it, for people who turn off motion:
    </p>
<pre tabindex="0" aria-label="HTML">&lt;picture&gt;
  &lt;source srcset="assets/gif/still/email.gif"
          media="(prefers-reduced-motion: reduce)"&gt;
  &lt;img src="assets/gif/email.gif" alt="E-mail me"&gt;
&lt;/picture&gt;</pre>
    <p>This page is generated by <code>npm run assets</code>; do not edit it by hand.</p>
{body}
  </main>
</body>
</html>
"""
    out = ROOT / "docs" / "assets.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page)


if __name__ == "__main__":
    sys.exit(main())
