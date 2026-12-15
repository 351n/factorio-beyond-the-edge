#!/usr/bin/env python3
"""Draw the lights and additive flash for a traveller crossing the veil (scripts/transfer.lua).

At 32 pixels a tile, before the game scales them to the traveller:

  traveller-tall    2 by 4 tiles: a person standing up
  traveller-round   4 by 4 tiles: a vehicle or a creature
  traveller-splash  4 by 4 tiles per frame, stretched vertically for a person
"""

from __future__ import annotations

import math
import struct
import zlib
from pathlib import Path

OUTPUT_DIRECTORY = Path(__file__).resolve().parent

SHAPES = {"traveller-tall": (64, 128), "traveller-round": (128, 128)}
SIZE = 128
FRAMES = 12


def png(width: int, height: int, pixels: list[tuple[int, int, int, int]]) -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    rows = b"".join(b"\0" + bytes(c for pixel in pixels[y * width:(y + 1) * width] for c in pixel) for y in range(height))
    header = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b"")


def radius(x: int, y: int, width: int, height: int) -> float:
    return math.hypot((x + 0.5) * 2 / width - 1, (y + 0.5) * 2 / height - 1)


def falloff(r: float) -> float:
    # Zero slope at both the centre and the rim. Put this in alpha only, so premultiplication
    # does not square the gradient a second time.
    return max(0.0, 1 - r * r) ** 2


def flash(r: float, frame: int) -> tuple[int, int, int, int]:
    # The flash starts at full strength. A softer pulse spreads out as the core fades.
    t = frame / FRAMES
    pulse = math.exp(-((r - 0.75 * t) / 0.24) ** 2)
    level = falloff(r) * (0.55 * (1 - t) ** 3 + 0.24 * pulse * (1 - t))
    return 98, 207, 255, round(255 * level)


def main() -> None:
    for name, (width, height) in SHAPES.items():
        pixels = [(255, 255, 255, round(255 * falloff(radius(x, y, width, height))))
                  for y in range(height) for x in range(width)]
        (OUTPUT_DIRECTORY / f"{name}.png").write_bytes(png(width, height, pixels))
        print(f"wrote {name}.png")
    pixels = [flash(radius(x, y, SIZE, SIZE), frame)
              for y in range(SIZE) for frame in range(FRAMES) for x in range(SIZE)]
    (OUTPUT_DIRECTORY / "traveller-splash.png").write_bytes(png(SIZE * FRAMES, SIZE, pixels))
    print("wrote traveller-splash.png")


if __name__ == "__main__":
    main()
