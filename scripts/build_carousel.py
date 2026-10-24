#!/usr/bin/env python3
"""Ottimizza le foto in carosello/ e genera gli slide HTML per index.html."""

from __future__ import annotations

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from PIL import Image

import optimize_images

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT.parent / "carosello"
OUT_DIR = ROOT / "assets" / "images" / "carosello"
MAX_W = 1200

MARKERS = (
    ("CAROUSEL_SLIDES_HERO", "hero-slide"),
    ("CAROUSEL_SLIDES_GALLERIA", "galleria-slide"),
)


def sort_key(path: Path) -> tuple[int, int | str]:
    stem = path.stem
    m = re.match(r"photo_(\d+)_", stem)
    if m:
        return (0, int(m.group(1)))
    return (1, stem)


def process_one(src: Path, out: Path) -> tuple[int, int]:
    img = optimize_images.enhance(Image.open(src))
    img = optimize_images.resize_max_width(img, MAX_W, allow_upscale=False)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "JPEG", quality=85, optimize=True, progressive=True)
    return img.size


def build_slides_html(
    entries: list[tuple[str, int, int, int]],
    id_prefix: str,
    *,
    prioritize_first: bool,
) -> str:
    lines: list[str] = []
    total = len(entries)
    alt_base = (
        "Allestimento festa, sweet table o Balloon Art realizzato da L'Angolo delle Meraviglie"
    )
    for i, (name, w, h, n) in enumerate(entries, start=1):
        if prioritize_first and i == 1:
            loading = "eager"
            fetch = ' fetchpriority="high"'
        else:
            loading = "lazy"
            fetch = ""
        indent = "                "
        lines.append(f'{indent}<li class="carousel-slide" id="{id_prefix}-{i}">')
        lines.append(f"{indent}  <figure class=\"carousel-figure\">")
        lines.append(
            f'{indent}    <img src="assets/images/carosello/{name}" '
            f'alt="{alt_base} — foto {n} di {total}" '
            f'width="{w}" height="{h}" loading="{loading}"{fetch}>'
        )
        lines.append(f"{indent}  </figure>")
        lines.append(f"{indent}</li>")
    return "\n".join(lines)


def replace_marker_block(text: str, marker_name: str, slides: str) -> str:
    start = f"<!-- {marker_name}_START -->"
    end = f"<!-- {marker_name}_END -->"
    block = f"{start}\n{slides}\n              {end}"
    if start not in text:
        raise SystemExit(f"Marker mancante in index.html: {marker_name}")
    return re.sub(
        rf"{re.escape(start)}.*?{re.escape(end)}",
        block,
        text,
        count=1,
        flags=re.DOTALL,
    )


def main() -> None:
    if not SRC_DIR.is_dir():
        raise SystemExit(f"Cartella non trovata: {SRC_DIR}")

    sources = sorted(
        [p for p in SRC_DIR.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}],
        key=sort_key,
    )
    if not sources:
        raise SystemExit(f"Nessuna immagine in {SRC_DIR}")

    entries: list[tuple[str, int, int, int]] = []
    for i, src in enumerate(sources, start=1):
        out_name = f"{i:02d}.jpg"
        out_path = OUT_DIR / out_name
        w, h = process_one(src, out_path)
        entries.append((out_name, w, h, i))
        print(f"  {src.name} → carosello/{out_name} ({w}x{h})")

    index = ROOT / "index.html"
    text = index.read_text(encoding="utf-8")

    for marker_name, id_prefix in MARKERS:
        prioritize = marker_name == "CAROUSEL_SLIDES_HERO"
        slides = build_slides_html(entries, id_prefix, prioritize_first=prioritize)
        text = replace_marker_block(text, marker_name, slides)

    text = re.sub(
        r'(<span class="carousel-total">)\d+(</span>)',
        rf"\g<1>{len(entries)}\2",
        text,
    )

    index.write_text(text, encoding="utf-8")
    print(f"\n{len(entries)} slide → {OUT_DIR.relative_to(ROOT)}")
    print("index.html aggiornato (Home + Galleria).")


if __name__ == "__main__":
    main()
