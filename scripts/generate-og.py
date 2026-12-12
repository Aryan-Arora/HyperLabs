"""
Generate the 1200x630 Open Graph share images in public/og/ (cream, the logo, the page title in DM Serif
Display with its italic twist, and the orbit motif). Run after changing a title:

    python3 scripts/generate-og.py

Needs Pillow and fontTools with brotli (pip install pillow fonttools brotli). Uses the self-hosted fonts
and logo artwork already in the repo, so the images match the site.
"""
import io

from pathlib import Path
from fontTools.ttLib import TTFont
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
W, H = 1200, 630

# Colours mirror src/styles/tokens.css.
CREAM = (0xFF, 0xF0, 0xE2)
MAROON = (0x76, 0x1D, 0x35)
CREAM_2 = (0xF6, 0xE1, 0xCD)
MARIGOLD = (0xF5, 0xB5, 0x44)
RANI = (0xC4, 0x2E, 0x5E)
INDIGO = (0x26, 0x30, 0x7A)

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


def ink(img: Image.Image, draw_fn) -> Image.Image:
    """Overprint one ink: draw it on white and multiply it onto the image, like the site's mix-blend-mode."""
    layer = Image.new("RGB", img.size, (255, 255, 255))
    draw_fn(ImageDraw.Draw(layer), layer)
    return ImageChops.multiply(img, layer)


def room(img: Image.Image, x: int, y: int, w: int) -> Image.Image:
    """The hero's room: a maroon arch (Strategy) with the three other inks overprinted inside it."""
    h = round(w * 1.2)
    d = ImageDraw.Draw(img)
    ax0, ax1, ay0 = x + round(w * 0.1), x + round(w * 0.9), y + round(h * 0.03)
    r = (ax1 - ax0) // 2
    d.rounded_rectangle((ax0, ay0, ax1, img.height + r), r, fill=CREAM_2, outline=MAROON, width=4)
    img = ink(img, lambda g, _: g.ellipse((x + w * 0.13, y + h * 0.2, x + w * 0.63, y + h * 0.2 + w * 0.5), fill=MARIGOLD))

    def capsule(g, layer):
        cap = Image.new("RGBA", (round(w * 0.6), round(w * 0.22)), (0, 0, 0, 0))
        ImageDraw.Draw(cap).rounded_rectangle((0, 0, cap.width - 1, cap.height - 1), cap.height // 2, fill=(*RANI, 255))
        cap = cap.rotate(32, expand=True, resample=Image.BICUBIC)
        layer.paste(cap, (x + round(w * 0.34), y + round(h * 0.38)), cap)

    img = ink(img, capsule)

    def block(g, layer):
        b = Image.new("RGBA", (round(w * 0.38), round(w * 0.38)), (0, 0, 0, 0))
        ImageDraw.Draw(b).rounded_rectangle((0, 0, b.width - 1, b.height - 1), 6, fill=(*INDIGO, 255))
        b = b.rotate(-8, expand=True, resample=Image.BICUBIC)
        layer.paste(b, (x + round(w * 0.2), y + round(h * 0.55)), b)

    return ink(img, block)


def render(slug: str, title: str, twist: str):
    img = room(Image.new("RGB", (W, H), CREAM), 830, 80, 330).convert("RGBA")

    logo = Image.open(ROOT / "src" / "assets" / "brand" / "hyprlabs-logo.png").convert("RGBA")
    lw = 300
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    img.alpha_composite(logo, (80, 72))

    d = ImageDraw.Draw(img)
    serif = font("dm-serif-display-latin-400-normal.woff2", 68)
    italic = font("dm-serif-display-latin-400-italic.woff2", 68)
    max_w = 720
    lines = [(l, serif, MAROON) for l in wrap(d, title, serif, max_w)]
    lines += [(l, italic, MAROON) for l in wrap(d, twist, italic, max_w)]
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
