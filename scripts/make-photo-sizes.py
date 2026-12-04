"""Web copies of the personal photos: a grid size and a viewer size, in sRGB and without metadata.

  _originals/profile-casual-*.jpeg       originals, kept on this machine only (ignored by git)
  assets/figures/thumbs/*.jpg            grid, short side 800 px
  assets/figures/large/*.jpg             viewer, long side 2000 px

    uv run --with pillow python scripts/make-photo-sizes.py
"""
import glob
import io
import os

from PIL import Image, ImageCms, ImageOps

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FIG = os.path.join(ROOT, "assets", "figures")
SRGB = ImageCms.createProfile("sRGB")


def save(im, folder, name, scale, quality):
    os.makedirs(os.path.join(FIG, folder), exist_ok=True)
    out = os.path.join(FIG, folder, name + ".jpg")
    small = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    small.save(out, "JPEG", quality=quality, optimize=True, progressive=True)
    return f"{folder}/{name}.jpg {small.width}x{small.height} {os.path.getsize(out) // 1024} KB"


for path in sorted(glob.glob(os.path.join(ROOT, "_originals", "profile-casual-*.jpeg"))):
    im = Image.open(path)
    icc = im.info.get("icc_profile")
    im = ImageOps.exif_transpose(im).convert("RGB")
    if icc:
        im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), SRGB, outputMode="RGB")
    name = os.path.splitext(os.path.basename(path))[0]
    print(save(im, "thumbs", name, 800 / min(im.size), 84), "|", save(im, "large", name, 2000 / max(im.size), 86))
