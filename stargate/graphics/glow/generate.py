#!/usr/bin/env python3
"""Draw the soft light shapes cast by a traveller crossing the veil (scripts/transfer.lua).

Each is a white oval that fades smoothly to nothing at its edge, drawn as a light (tinted cyan at
runtime). Standard library only, so a rerun over unchanged code writes identical files. At 32 pixels
a tile:

  traveller-tall   2 by 4 tiles: a person standing up
  traveller-round  4 by 4 tiles: a vehicle or a creature
"""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

OUTPUT_DIRECTORY = Path(__file__).resolve().parent

SHAPES = {"traveller-tall": (64, 128), "traveller-round": (128, 128)}


def png(width: int, height: int, pixels: list[tuple[int, int, int, int]]) -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    rows = b"".join(b"\0" + bytes(c for pixel in pixels[y * width:(y + 1) * width] for c in pixel) for y in range(height))
    header = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b"")


def oval(width: int, height: int) -> list[tuple[int, int, int, int]]:
    pixels = []
    for y in range(height):
        for x in range(width):
            dx = (x + 0.5) / width * 2 - 1
            dy = (y + 0.5) / height * 2 - 1
            # Bright through the middle, then a long smooth falloff to zero at the edge.
            level = max(0.0, 1.0 - (dx * dx + dy * dy)) ** 2
            value = round(255 * level)
            pixels.append((value, value, value, value))
    return pixels


def main() -> None:
    for name, (width, height) in SHAPES.items():
        (OUTPUT_DIRECTORY / f"{name}.png").write_bytes(png(width, height, oval(width, height)))
        print(f"wrote {name}.png")


if __name__ == "__main__":
    main()
