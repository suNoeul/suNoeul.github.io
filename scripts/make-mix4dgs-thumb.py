"""Research thumbnail for Mix4DGS: one block split by two slanted cuts into rendering / 3D correspondence / group contributions.

Each part shows the same tall crop of the same frame, centred on the person and the dog.
The three source panels stay on this machine under _originals/mix4dgs/ (ignored by git).

    uv run --with pillow python scripts/make-mix4dgs-thumb.py
"""
import os

from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "_originals", "mix4dgs")
a_path, b_path, c_path = (os.path.join(SRC, n) for n in
                          ("a_novel_view_rendering.png", "b_3d_correspondence.png", "c_group_contributions.png"))
out_path = os.path.join(ROOT, "assets", "figures", "mix4dgs-thumb.jpg")
W, H = 1500, 800           # canvas, the ratio of the other research thumbnails
SLANT = 100                # horizontal travel of each cut from bottom to top ("/")
GAP = 14                   # white gap along each cut
PART = W // 3
STRIP_W = PART + SLANT + 20   # each crop is wider than its part so that the slanted sides stay covered
TOP = 79                   # rows cut from the top of the frame (ceiling), which makes the subject a little larger

panels = [Image.open(p).convert("RGB") for p in (a_path, b_path, c_path)]
sw, sh = panels[0].size

# The subject (person and dog) is where the group map is blue (anchored Gaussians).
px = panels[2].load()
xs, ys = [], []
for y in range(0, sh, 3):
    for x in range(0, sw, 3):
        r, g, b = px[x, y]
        if b > 170 and r < 130 and b - r > 70:
            xs.append(x); ys.append(y)
xs.sort(); ys.sort()
lo, hi = int(len(xs) * 0.005), int(len(xs) * 0.995)
box = (xs[lo], ys[lo], xs[hi], ys[hi])
print("subject box in the source:", box, "of", (sw, sh))

scale = H / (sh - TOP)
crop_w = round(STRIP_W / scale)
cx = (box[0] + box[2]) / 2
x0 = max(0, min(sw - crop_w, round(cx - crop_w / 2)))
print("crop x:", x0, "to", x0 + crop_w, "| scale", round(scale, 3))

canvas = Image.new("RGB", (W, H), (255, 255, 255))
AA = 4
for k, panel in enumerate(panels):
    strip = panel.crop((x0, TOP, x0 + crop_w, sh)).resize((STRIP_W, H), Image.LANCZOS)
    left = k * PART + PART // 2 - STRIP_W // 2    # the crop centre sits on the centre of its part
    top_l, bot_l = k * PART + SLANT / 2 + GAP / 2, k * PART - SLANT / 2 + GAP / 2
    top_r, bot_r = (k + 1) * PART + SLANT / 2 - GAP / 2, (k + 1) * PART - SLANT / 2 - GAP / 2
    if k == 0:
        top_l = bot_l = 0
    if k == 2:
        top_r = bot_r = W
    mask = Image.new("L", (W * AA, H * AA), 0)
    ImageDraw.Draw(mask).polygon([(top_l * AA, 0), (top_r * AA, 0), (bot_r * AA, H * AA), (bot_l * AA, H * AA)], fill=255)
    mask = mask.resize((W, H), Image.LANCZOS)
    layer = Image.new("RGB", (W, H), (255, 255, 255))
    layer.paste(strip, (left, 0))
    canvas.paste(layer, (0, 0), mask)

canvas.save(out_path, "JPEG", quality=90, optimize=True, progressive=True)
print("wrote", os.path.relpath(out_path, ROOT), canvas.size)
