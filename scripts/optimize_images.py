#!/usr/bin/env python3
"""Migliora le foto del negozio per il web: colori, nitidezza, crop e compressione."""

from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "images"
OUT = ROOT / "assets" / "photos"

# (nome output, file sorgente, aspect ratio, larghezza max)
PHOTOS = [
    ("about.jpg", "photo_2026-06-12_17-41-51.jpg", (4, 3), 960),
    ("artigianato-decorazioni.jpg", "photo_2026-06-12_17-41-58.jpg", (5, 3), 640),
    ("artigianato-candele.jpg", "photo_2026-06-12_17-41-54.jpg", (5, 3), 640),
    ("artigianato-bomboniere.jpg", "photo_2026-06-12_17-41-44.jpg", (5, 3), 640),
    ("artigianato-gadget.jpg", "photo_2026-06-12_17-41-46.jpg", (5, 3), 640),
    ("artigianato-neonato.jpg", "photo_2026-06-12_17-41-48.jpg", (5, 3), 640),
    ("artigianato-uncinetto.jpg", "photo_2026-06-12_17-41-53.jpg", (5, 3), 640),
    ("eventi-allestimenti.jpg", "decorazioni.png", (16, 9), 960),
    ("eventi-tema.jpg", "tema.png", (16, 9), 960),
    ("eventi-balloon.jpg", "ballon.png", (16, 9), 960),
    ("eventi-sweet-table-compleanno-18.jpg", "photo_2026-06-12_17-39-30.jpg", (4, 5), 1024),
    ("retail.jpg", None, (16, 10), 960),  # store.png
]


def enhance(img: Image.Image, *, strong: bool = False) -> Image.Image:
    img = ImageOps.exif_transpose(img)
    if img.mode != "RGB":
        img = img.convert("RGB")

    img = ImageOps.autocontrast(img, cutoff=1)

    # Corregge leggermente il giallo delle foto indoor
    r, g, b = img.split()
    r = r.point(lambda v: min(255, int(v * 0.96)))
    b = b.point(lambda v: min(255, int(v * 1.04)))
    img = Image.merge("RGB", (r, g, b))

    color = 1.18 if strong else 1.14
    contrast = 1.10 if strong else 1.07
    brightness = 1.05 if strong else 1.03

    img = ImageEnhance.Color(img).enhance(color)
    img = ImageEnhance.Contrast(img).enhance(contrast)
    img = ImageEnhance.Brightness(img).enhance(brightness)
    img = ImageEnhance.Sharpness(img).enhance(1.35)
    img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=110, threshold=2))
    return img


def crop_to_ratio(img: Image.Image, ratio_w: int, ratio_h: int) -> Image.Image:
    w, h = img.size
    target = ratio_w / ratio_h
    current = w / h

    if current > target:
        new_w = int(h * target)
        left = (w - new_w) // 2
        return img.crop((left, 0, left + new_w, h))

    new_h = int(w / target)
    top = (h - new_h) // 2
    return img.crop((0, top, w, top + new_h))


def resize_max_width(img: Image.Image, max_w: int, *, allow_upscale: bool = False) -> Image.Image:
    w, h = img.size
    if w == max_w:
        return img
    if w < max_w and not allow_upscale:
        return img
    if w < max_w:
        new_h = int(h * max_w / w)
        return img.resize((max_w, new_h), Image.Resampling.LANCZOS)
    new_h = int(h * max_w / w)
    return img.resize((max_w, new_h), Image.Resampling.LANCZOS)


def process(name: str, source: str | None, ratio: tuple[int, int], max_w: int) -> None:
    if source is None:
        path = ROOT / "assets" / "store.png"
        strong = True
        upscale = True
    else:
        path = SRC / source
        strong = False
        upscale = False

    img = Image.open(path)
    img = enhance(img, strong=strong)
    img = crop_to_ratio(img, *ratio)
    img = resize_max_width(img, max_w, allow_upscale=upscale)

    out_path = OUT / name
    img.save(out_path, "JPEG", quality=85, optimize=True, progressive=True)
    print(f"  {out_path.name}  ({img.size[0]}x{img.size[1]})")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    print(f"Output → {OUT}\n")
    for item in PHOTOS:
        process(*item)
    print("\nFatto.")


if __name__ == "__main__":
    main()
