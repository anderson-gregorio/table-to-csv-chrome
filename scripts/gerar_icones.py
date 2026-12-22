#!/usr/bin/env python3
"""Gera icons/16.png, 48.png e 128.png sem dependências externas."""
import struct
import zlib
from pathlib import Path

SS = 4  # supersampling para suavizar bordas
BG = (37, 99, 235)
FG = (255, 255, 255)
HEAD = (147, 197, 253)


def inside_round_rect(x, y, size, r):
    cx = min(max(x, r), size - r)
    cy = min(max(y, r), size - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def pixel(x, y, s):
    """Cor RGBA em coordenadas de 0..s (espaço supersampled)."""
    if not inside_round_rect(x, y, s, s * 0.22):
        return (0, 0, 0, 0)
    m = s * 0.2
    left, top, right, bottom = m, m, s - m, s - m
    if not (left <= x < right and top <= y < bottom):
        return BG + (255,)
    w = max(1.0, s * 0.045)  # espessura da linha
    rows, cols = 3, 3
    cw = (right - left) / cols
    rh = (bottom - top) / rows
    on_border = x - left < w or right - x <= w or y - top < w or bottom - y <= w
    on_vline = any(abs(x - (left + cw * i)) < w / 2 for i in range(1, cols))
    on_hline = any(abs(y - (top + rh * j)) < w / 2 for j in range(1, rows))
    if on_border or on_vline or on_hline:
        return FG + (255,)
    if y < top + rh:
        return HEAD + (255,)
    return BG + (255,)


def render(size):
    big = size * SS
    rows = []
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            acc = [0, 0, 0, 0]
            for sy in range(SS):
                for sx in range(SS):
                    r, g, b, a = pixel(px * SS + sx + 0.5, py * SS + sy + 0.5, big)
                    acc[0] += r * a
                    acc[1] += g * a
                    acc[2] += b * a
                    acc[3] += a
            n = SS * SS
            a = acc[3]
            if a:
                row += bytes([acc[0] // a, acc[1] // a, acc[2] // a, a // n])
            else:
                row += bytes(4)
        rows.append(bytes(row))
    return b"".join(rows)


def png(size):
    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(render(size), 9))
        + chunk(b"IEND", b"")
    )


if __name__ == "__main__":
    out = Path(__file__).resolve().parent.parent / "icons"
    out.mkdir(exist_ok=True)
    for s in (16, 48, 128):
        (out / f"{s}.png").write_bytes(png(s))
        print(f"icons/{s}.png")
