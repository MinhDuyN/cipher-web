"""Tạo vân bề mặt cho giao diện: giấy kraft và giấy viết.

    python scripts/anh/tao-van.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[2] / 'public' / 'textures'
rng = np.random.default_rng(22)


def noise(w, h, sx, sy):
    small = rng.standard_normal((max(2, int(h / sy)) + 1, max(2, int(w / sx)) + 1)).astype(np.float32)
    big = np.asarray(Image.fromarray(small).resize((w, h), Image.BICUBIC))
    return big / big.std()


def fibres(w, h, count, length, alpha):
    """Sợi giấy ngắn, cong, nằm lộn xộn."""
    layer = Image.new('L', (w * 2, h * 2), 128)
    draw = ImageDraw.Draw(layer)
    for _ in range(count):
        x, y = rng.uniform(0, w * 2), rng.uniform(0, h * 2)
        angle, bend = rng.uniform(0, np.pi), rng.normal(0, 0.12)
        points = [(x, y)]
        for _ in range(int(rng.uniform(4, 9))):
            x, y, angle = x + np.cos(angle) * length, y + np.sin(angle) * length, angle + bend
            points.append((x, y))
        draw.line(points, fill=int(128 + rng.choice((-1, 1)) * rng.uniform(20, 110)), width=int(rng.choice((1, 1, 2))))
    layer = layer.resize((w, h), Image.LANCZOS)
    return (np.asarray(layer, np.float32) - 128) / 128 * alpha


def save(name, base, light, quality=82):
    image = np.array(base, np.float32)[None, None] * (1 + light[..., None])
    Image.fromarray(np.clip(image, 0, 255).astype(np.uint8)).save(OUT / name, 'WEBP', quality=quality, method=6)


def crease(w, h, x0, y0, x1, y1, width):
    """Nếp gấp: một bên sáng, một bên tối."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    length = np.hypot(x1 - x0, y1 - y0)
    distance = ((x - x0) * (y1 - y0) - (y - y0) * (x1 - x0)) / length + noise(w, h, 60, 60) * 1.2
    return -distance / width * np.exp(-((distance / width) ** 2))


w, h = 1400, 1000
kraft = (
    fibres(w, h, 16000, 6, 0.20)
    + noise(w, h, 260, 200) * 0.022
    + noise(w, h, 3, 2) * 0.020
    + noise(w, h, 90, 3) * 0.008
    + crease(w, h, 0, 690, w, 640, 5) * 0.10
    + crease(w, h, 980, 0, 1120, h, 4) * 0.07
    + crease(w, h, 1180, h, w, 800, 5) * 0.16
)
save('kraft.webp', (196, 160, 112), kraft)

w, h = 900, 1200
paper = fibres(w, h, 9000, 4, 0.035) + noise(w, h, 200, 200) * 0.010 + noise(w, h, 2, 2) * 0.010
save('giay.webp', (243, 241, 234), paper, 80)
