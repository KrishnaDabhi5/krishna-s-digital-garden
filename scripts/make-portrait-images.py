"""Write the web sizes of the home-page portrait.

Usage:
    python scripts/make-portrait-images.py design-assets/krishna-portrait.png public/images/portrait

Writes AVIF (quality 55) and WebP (quality 78) at 432, 648 and 864 px wide, and a
progressive JPEG (quality 82) at 864 px for browsers without either. The source must
be 3:4 and at least 864 px wide: the detection boxes in src/content/hero.ts are
measured on that framing. Needs Pillow 11.2 or newer, for AVIF.
"""

import sys
from pathlib import Path

from PIL import Image, features

WIDTHS = (432, 648, 864)


def save(image: Image.Image, path: Path, fmt: str, **options) -> None:
    image.save(path, fmt, **options)
    print(f"{path.name:<18} {image.width}x{image.height}  {path.stat().st_size / 1024:6.1f} KB")


def main(source: str, out_dir: str) -> None:
    if not features.check("avif"):
        sys.exit("This Pillow cannot write AVIF. Install Pillow 11.2 or newer.")
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as original:
        image = original.convert("RGB")
    if image.width < max(WIDTHS) or abs(image.width / image.height - 3 / 4) > 0.005:
        sys.exit(f"Expected a 3:4 image at least {max(WIDTHS)} px wide, got {image.width}x{image.height}.")
    for width in WIDTHS:
        height = round(image.height * width / image.width)
        sized = image if width == image.width else image.resize((width, height), Image.Resampling.LANCZOS)
        save(sized, out / f"portrait-{width}.avif", "AVIF", quality=55, speed=4)
        save(sized, out / f"portrait-{width}.webp", "WEBP", quality=78, method=6)
        if width == max(WIDTHS):
            save(sized, out / f"portrait-{width}.jpg", "JPEG", quality=82, progressive=True, optimize=True)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
