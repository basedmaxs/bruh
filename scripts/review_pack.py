# usage: python scripts/review_pack.py <slug> [stills|video]
# Makes the pack the picture reviewer works from: review sheets (8 pictures each, with the time and the caption on the
# picture), a table of what is said at each second, and measured hints (flat or dark pictures, stretches where nothing
# changes, how often the picture changes). The pictures are out/<slug>/r_<seconds>s_f<frame>.jpg, one a second.
import glob, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug = sys.argv[1]
source = sys.argv[2] if len(sys.argv) > 2 else "stills"
out = os.path.join(root, "out", slug)
story = json.load(open(os.path.join(out, "story.json"), encoding="utf-8"))
fps = story["fps"]

files = []
for f in glob.glob(os.path.join(out, "r_*s_f*.jpg")):
    m = re.search(r"r_([\d.]+)s_f(\d+)\.jpg$", f)
    if m:
        files.append((float(m.group(1)), int(m.group(2)), f))
files.sort(key=lambda x: x[1])
if not files:
    sys.exit("No review pictures (out/%s/r_*.jpg). Run: node run.mjs review %s" % (slug, slug))

def line_at(t):
    for ln in story["lines"]:
        if ln["s"] - 0.05 <= t <= ln["e"] + 0.05:
            return ln["text"]
    return ""

def caption_at(frame):
    for c in story["captions"]:
        if c[0] <= frame < c[1]:
            return c[2]
    return ""

rows, prev = [], None
for t, frame, f in files:
    im = Image.open(f).convert("RGB")
    g = np.asarray(im.convert("L").resize((90, 160)), dtype=float) / 255.0
    diff = None if prev is None else float(np.abs(g - prev).mean())
    flags = []
    if g.std() < 0.04: flags.append("FLAT (almost one colour)")
    if g.mean() < 0.10: flags.append("DARK")
    if g.mean() > 0.92: flags.append("BRIGHT (washed out)")
    rows.append({"t": t, "frame": frame, "file": os.path.relpath(f, root).replace("\\", "/"), "diff": diff, "flags": flags,
                 "line": line_at(t), "caption": caption_at(frame)})
    prev = g

# measured hints
changes = [r["t"] for r in rows if r["diff"] is not None and r["diff"] >= 0.12]
per_min = len(changes) / max(1.0, story["seconds"]) * 60
run, best, best_at = 0, 0, 0
for r in rows:
    if r["diff"] is not None and r["diff"] < 0.03:
        run += 1
        if run > best: best, best_at = run, r["t"]
    else:
        run = 0
hints = []
if best >= 4: hints.append("%d seconds in a row where almost nothing changes, ending at %.1f s: is that a chosen beat?" % (best, best_at))
if per_min < 8: hints.append("the picture changes clearly only %.0f times a minute (the reference shorts: 11 to 33)" % per_min)
for r in rows:
    for fl in r["flags"]:
        hints.append("%.1f s: %s" % (r["t"], fl))

# review sheets: 8 pictures each (4 x 2), the time and the caption on every picture
cw, sheets = 300, []
for k in range(0, len(rows), 8):
    chunk = rows[k:k + 8]
    ims = [Image.open(os.path.join(root, r["file"])).convert("RGB") for r in chunk]
    ch = int(cw * ims[0].height / ims[0].width)
    sheet = Image.new("RGB", (4 * (cw + 4), 2 * (ch + 4)), "black")
    for i, (im, r) in enumerate(zip(ims, chunk)):
        im = im.resize((cw, ch), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        label = "%.1fs  %s" % (r["t"], r["caption"])
        d.rectangle([0, 0, 10 + 6 * len(label), 16], fill="black")
        d.text((4, 2), label, fill="white")
        sheet.paste(im, ((i % 4) * (cw + 4), (i // 4) * (ch + 4)))
    name = os.path.join(out, "review_sheet%d.jpg" % (k // 8 + 1))
    sheet.save(name, quality=88)
    sheets.append(os.path.relpath(name, root).replace("\\", "/"))

md = ["# Review pack: %s (%s)" % (slug, "frames of the finished video" if source == "video" else "stills of the scene"), "",
      "For the picture reviewer (agents/picture-reviewer.md, checklist references/review.md).", "",
      "Look at every sheet in this order, then open any suspicious second at full size (the file names are in the table):", ""]
md += ["- `%s`" % s for s in sheets]
md += ["", "## Measured hints (not findings: look first)", ""]
md += ["- " + h for h in hints] or ["- none"]
md += ["", "Picture changes: %d in %.0f s (%.0f a minute)." % (len(changes), story["seconds"], per_min), "",
       "## What is said and shown, second by second", "", "| s | frame | caption | line being spoken | picture | hint |", "|---|---|---|---|---|---|"]
for r in rows:
    md.append("| %.1f | %d | %s | %s | `%s` | %s |" % (r["t"], r["frame"], r["caption"], r["line"][:70], os.path.basename(r["file"]), "; ".join(r["flags"])))
open(os.path.join(out, "REVIEW_PACK.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")
json.dump(rows, open(os.path.join(out, "review.json"), "w"), indent=1)
print("REVIEW PACK READY: out/%s/REVIEW_PACK.md, %d sheets (%s), %d pictures, %d hints" % (slug, len(sheets), ", ".join(sheets), len(rows), len(hints)))
