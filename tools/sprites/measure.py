#!/usr/bin/env python3
"""Measures how dark, sharp, and colorful sprites are, beside vanilla buildings.

    python3 tools/sprites/measure.py [sprite.png[@x0,y0,x1,y1] ...]

Prints vanilla's reference buildings first, then each given sprite, or only the part of it in the
box (in pixels). docs/dev/sprite-modeling.md explains the columns and the values to aim for. Only
fully opaque pixels away from the outline count. FACTORIO_DATA overrides the Factorio data
directory. Needs Pillow and numpy.
"""
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

DATA = Path(os.environ.get("FACTORIO_DATA", "/Applications/factorio.app/Contents/data"))
# Path in the data directory, and the size of the first frame where the file is an animation.
VANILLA = [
    ("base/graphics/entity/rocket-silo/06-rocket-silo.png", None),
    ("base/graphics/entity/nuclear-reactor/reactor.png", None),
    ("base/graphics/entity/beacon/beacon-bottom.png", None),
    ("base/graphics/entity/substation/substation.png", (138, 270)),
    ("base/graphics/entity/storage-tank/storage-tank.png", (219, 215)),
    ("space-age/graphics/entity/fusion-reactor/fusion-reactor-main.png", (444, 456)),
    ("space-age/graphics/entity/cryogenic-plant/cryogenic-plant-main.png", None),
]


def measure(name, image):
    pixels = np.asarray(image, dtype=float)
    inside = np.asarray(image.getchannel("A").filter(ImageFilter.MinFilter(9))) > 250
    if not inside.any():
        print(f"{name:34s} no opaque area")
        return
    light = pixels[..., :3] @ [0.2126, 0.7152, 0.0722]
    grey = Image.fromarray(light.clip(0, 255).astype("uint8"))
    small, large = (np.asarray(grey.filter(ImageFilter.GaussianBlur(r)), dtype=float) for r in (1, 4))
    color = pixels[..., :3][inside]
    brightest = color.max(axis=1)
    lit = brightest > 30  # the hue of nearly black pixels is noise
    saturation = np.median((brightest - color.min(axis=1))[lit] / brightest[lit])
    p5, p50, p95 = np.percentile(light[inside], [5, 50, 95])
    print(f"{name:34s} {p5:5.0f} {p50:5.0f} {p95:5.0f} {(light - small)[inside].std():6.1f} {(small - large)[inside].std():6.1f}"
          f" {saturation:7.2f} {(color[:, 0] - color[:, 2]).mean():+6.0f}")


def main():
    print(f"{'':34s} {'p5':>5s} {'p50':>5s} {'p95':>5s} {'fine':>6s} {'mid':>6s} {'satur.':>7s} {'warmth':>6s}")
    for path, size in VANILLA:
        if (DATA / path).exists():
            image = Image.open(DATA / path).convert("RGBA")
            measure(Path(path).stem, image.crop((0, 0, *size)) if size else image)
        else:
            print(f"{Path(path).stem:34s} not found; set FACTORIO_DATA", file=sys.stderr)
    for argument in sys.argv[1:]:
        path, _, box = argument.partition("@")
        image = Image.open(path).convert("RGBA")
        measure(Path(path).stem + (f" @{box}" if box else ""), image.crop([int(v) for v in box.split(",")]) if box else image)


if __name__ == "__main__":
    main()
