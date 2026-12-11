"""
Generate the 1200x630 Open Graph share images in public/og/ (cream, the logo, the page title in DM Serif
Display with its italic twist, and the orbit motif). Run after changing a title:

    python3 scripts/generate-og.py

Needs Pillow and fontTools with brotli (pip install pillow fonttools brotli). Uses the self-hosted fonts
and logo artwork already in the repo, so the images match the site.
"""
import io
import math
from pathlib import Path
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
W, H = 1200, 630

# Colours mirror src/styles/tokens.css.
CREAM = (0xFF, 0xF0, 0xE2)
MAROON = (0x76, 0x1D, 0x35)
TERRACOTTA = (0xC3, 0x7D, 0x69)
TERRACOTTA_INK = (0x9A, 0x52, 0x40)

PAGES = {
    "default": ("Brand, marketing and tech.", "Finally in the same room."),
    "home": ("Brand, marketing and tech.", "Finally in the same room."),
    "services": ("Everything a growing brand needs.", "Planned as one."),
    "work": ("Work we are proud of.", "No borrowed logos."),
    "about": ("Three founders, one idea.", "Brand, marketing and tech together."),
    "contact": ("Start a conversation.", "We will take it from there."),
}


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    f = TTFont(ROOT / "public" / "fonts" / name)
    f.flavor = None
    buf = io.BytesIO()
    f.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size)


def wrap(draw: ImageDraw.ImageDraw, text: str, fnt, max_w: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=fnt) <= max_w:
            line = trial
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def ellipse_points(cx, cy, rx, ry, angle_deg, n=360):
    a = math.radians(angle_deg)
    return [
        (cx + rx * math.cos(t) * math.cos(a) - ry * math.sin(t) * math.sin(a),
         cy + rx * math.cos(t) * math.sin(a) + ry * math.sin(t) * math.cos(a))
        for t in (2 * math.pi * i / n for i in range(n + 1))
    ]


def orbit(draw: ImageDraw.ImageDraw, cx: int, cy: int, s: float):
    draw.ellipse((cx - 150 * s, cy - 150 * s, cx + 150 * s, cy + 150 * s), outline=(*TERRACOTTA, 110), width=2)
    draw.line(ellipse_points(cx, cy, 188 * s, 72 * s, -22), fill=(*TERRACOTTA, 255), width=2)
    draw.line(ellipse_points(cx, cy, 176 * s, 58 * s, 28), fill=(*TERRACOTTA, 255), width=2)
    mx, my = cx + 174 * s, cy - 70 * s
    draw.ellipse((mx - 7, my - 7, mx + 7, my + 7), fill=(*TERRACOTTA, 255))
    draw.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), fill=(*MAROON, 255))


def render(slug: str, title: str, twist: str):
    img = Image.new("RGBA", (W, H), (*CREAM, 255))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    orbit(ImageDraw.Draw(layer), 1010, 330, 1.45)
    img.alpha_composite(layer)

    logo = Image.open(ROOT / "src" / "assets" / "brand" / "hyprlabs-logo.png").convert("RGBA")
    lw = 300
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    img.alpha_composite(logo, (80, 72))

    d = ImageDraw.Draw(img)
    serif = font("dm-serif-display-latin-400-normal.woff2", 68)
    italic = font("dm-serif-display-latin-400-italic.woff2", 68)
    max_w = 760
    lines = [(l, serif, MAROON) for l in wrap(d, title, serif, max_w)]
    lines += [(l, italic, TERRACOTTA_INK) for l in wrap(d, twist, italic, max_w)]
    line_h = 78
    y = H - 80 - line_h * len(lines)
    for text, fnt, colour in lines:
        d.text((80, y), text, font=fnt, fill=colour)
        y += line_h

    img.convert("RGB").save(OUT / f"{slug}.png", optimize=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, (title, twist) in PAGES.items():
        render(slug, title, twist)
        print(f"public/og/{slug}.png")
