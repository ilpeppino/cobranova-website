"""Regenerate CobraNova's original leather relief and storyboard studies using Pillow."""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2] / "public"
COURT = ROOT / "images/court"
INK = (155, 155, 153)
DIM = (69, 69, 67)


def seam_distance(x, y):
    return min(abs(x), abs(y), abs(abs(x) - (0.72 - 0.58 * y * y)))


def leather_relief():
    rng = random.Random(30)
    width, height = 1024, 512
    relief = Image.new("L", (width, height), 94)
    ink = ImageDraw.Draw(relief)
    rows, columns = 113, 226
    for row in range(rows):
        for column in range(columns):
            cx = (column + (row % 2) / 2) * width / columns + rng.uniform(-0.9, 0.9)
            cy = row * height / rows + rng.uniform(-0.8, 0.8)
            radius = rng.uniform(1, 2.4)
            ink.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=rng.randint(126, 235))

    relief = relief.filter(ImageFilter.GaussianBlur(0.65))
    pixels = relief.load()
    azimuths = [math.cos((column + 0.5) * 2 * math.pi / width) for column in range(width)]
    for row in range(height):
        polar = (row + 0.5) * math.pi / height
        y = math.cos(polar)
        span = math.sin(polar)
        for column, cosine in enumerate(azimuths):
            distance = seam_distance(-span * cosine, y)
            if distance < 0.022:
                mix = min(1, max(0, (distance - 0.009) / 0.013))
                pixels[column, row] = round(42 + (pixels[column, row] - 42) * mix)
    roughness = relief.point(lambda value: round(209 + value * 0.14))
    Image.merge("RGB", (relief, roughness, roughness)).save(ROOT / "textures/ball-relief.webp", lossless=True)


def ball_still():
    rng = random.Random(75)
    size = 520
    image = Image.new("RGBA", (size, size))
    pixels = image.load()
    angle = -0.62
    for row in range(size):
        y = 1 - 2 * (row + 0.5) / size
        for column in range(size):
            x = 2 * (column + 0.5) / size - 1
            r2 = x * x + y * y
            if r2 >= 1:
                continue
            z = math.sqrt(1 - r2)
            ax = math.cos(angle) * x + math.sin(angle) * y
            ay = -math.sin(angle) * x + math.cos(angle) * y
            seam = seam_distance(ax * 0.82 + z * 0.57, ay)
            light = max(0, -0.42 * x + 0.75 * y + 0.44 * z)
            rim = (1 - z) ** 4 * max(0, 0.7 * x + y) * 60
            pebble = math.sin(column * 1.65 + math.sin(row * 1.7)) * math.sin(row * 1.7)
            tone = 13 + 74 * light ** 1.7 + rim + (6 * pebble + rng.uniform(-3, 3)) * light
            if seam < 0.014:
                tone *= 0.39 + 0.61 * (seam / 0.014) ** 2
            gray = min(255, max(0, int(tone)))
            pixels[column, row] = (gray, gray, gray, min(255, int((1 - r2) * size * 100)))
    image.save(COURT / "ball-study.webp", quality=88)


def diagram(name, draw_scene):
    image = Image.new("RGB", (880, 680), (14, 14, 14))
    draw = ImageDraw.Draw(image)
    for x in range(40, 880, 40):
        draw.line((x, 0, x, 680), fill=(24, 24, 24))
    for y in range(40, 680, 40):
        draw.line((0, y, 880, y), fill=(24, 24, 24))
    draw.rectangle((40, 40, 840, 640), outline=(52, 52, 52), width=2)
    draw_scene(draw)
    image.save(COURT / f"{name}-study.webp", quality=83)


def ball(draw, x, y, radius):
    box = (x - radius, y - radius, x + radius, y + radius)
    draw.ellipse(box, fill=(34, 34, 34), outline=INK, width=3)
    draw.line((x - radius, y, x + radius, y), fill=DIM, width=2)
    draw.arc((x - radius / 2, y - radius, x + radius / 2, y + radius), 0, 360, fill=DIM, width=2)


def catch(draw):
    ball(draw, 500, 300, 127)
    draw.line([(282, 500), (372, 406), (402, 375), (427, 389), (442, 412), (392, 459), (340, 540)], fill=INK, width=4)
    draw.line([(743, 502), (664, 410), (614, 382), (587, 395), (573, 418), (631, 452), (684, 539)], fill=INK, width=4)
    draw.line((200, 300, 331, 300), fill=DIM, width=2)
    draw.line([(312, 288), (331, 300), (312, 312)], fill=DIM, width=2)


def shot(draw):
    draw.arc((142, 175, 708, 583), 194, 353, fill=INK, width=3)
    draw.line((691, 242, 691, 400), fill=INK, width=4)
    draw.ellipse((590, 342, 693, 369), outline=INK, width=3)
    ball(draw, 448, 181, 42)


def score(draw):
    draw.line((440, 117, 440, 204), fill=DIM, width=2)
    draw.ellipse((281, 210, 599, 284), outline=INK, width=4)
    for x in range(299, 600, 42):
        draw.line([(x, 265), (440 + (x - 440) * 0.64, 459)], fill=DIM, width=3)
    draw.arc((338, 432, 542, 480), 0, 180, fill=INK, width=3)
    ball(draw, 440, 370, 57)


def team(draw):
    draw.rectangle((114, 100, 766, 580), outline=DIM, width=3)
    draw.line((440, 100, 440, 580), fill=DIM, width=2)
    draw.ellipse((295, 195, 585, 485), outline=DIM, width=3)
    for i in range(5):
        angle = i * 2 * math.pi / 5 - math.pi / 2
        x, y = 440 + 112 * math.cos(angle), 340 + 112 * math.sin(angle)
        draw.ellipse((x - 24, y - 24, x + 24, y + 24), fill=(38, 38, 38), outline=INK, width=3)
    ball(draw, 440, 340, 37)


if __name__ == "__main__":
    leather_relief()
    ball_still()
    for name, render in (("player", catch), ("shot", shot), ("score", score), ("team", team)):
        diagram(name, render)
