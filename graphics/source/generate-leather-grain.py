"""Generate a periodic linear leather-grain tile using Python and cwebp."""

import math
import random
import subprocess
import tempfile
from pathlib import Path

SIZE = 256
CELLS = 11
STEP = SIZE / CELLS
OUT = Path(__file__).resolve().parents[2] / "public/textures/ball-leather-grain.webp"


def build_tile():
    rng = random.Random(502)
    pebbles = [
        [(rng.uniform(-0.2, 0.2), rng.uniform(-0.2, 0.2),
          rng.uniform(0.36, 0.54), rng.uniform(0.36, 0.54), rng.uniform(0.65, 1))
         for _ in range(CELLS)]
        for _ in range(CELLS)
    ]
    pixels = bytearray()
    for y in range(SIZE):
        for x in range(SIZE):
            height = 0
            for row in range(int(y / STEP) - 1, int(y / STEP) + 2):
                for col in range(int(x / STEP) - 1, int(x / STEP) + 2):
                    dx, dy, rx, ry, amplitude = pebbles[row % CELLS][col % CELLS]
                    u = (x + 0.5) / STEP - col - 0.5 - dx
                    v = (y + 0.5) / STEP - row - 0.5 - dy
                    dome = max(0, 1 - (u / rx) ** 2 - (v / ry) ** 2)
                    height = max(height, amplitude * dome ** 1.5)
            roughness = round(140 - height * 24)
            value = round(28 + height * 206)
            pores = round(110 + 9 * math.sin(math.tau * 37 * x / SIZE) * math.cos(math.tau * 43 * y / SIZE))
            pixels.extend((value, roughness, pores))
    return f"P6\n{SIZE} {SIZE}\n255\n".encode() + pixels


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as work:
        source = Path(work) / "leather.ppm"
        source.write_bytes(build_tile())
        subprocess.run(["cwebp", "-quiet", "-lossless", str(source), "-o", str(OUT)], check=True)
