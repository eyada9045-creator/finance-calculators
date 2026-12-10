"""Generates the icon set and the Open Graph image. Run once from the site root:
python3 build/make-assets.py
Requires Pillow. The site does not depend on this script at runtime."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ACCENT = (14, 124, 102)
LIGHT = (250, 250, 248)
INK = (26, 26, 23)
MUTED = (107, 107, 99)
BORDER = (231, 229, 225)


def rounded(size, radius, bg, bar_color, bars=((0.30, 0.47), (0.56, 0.73)), bar_width=0.06):
    scale = 4
    big = Image.new("RGBA", (size * scale, size * scale), (0, 0, 0, 0))
    draw = ImageDraw.Draw(big)
    draw.rounded_rectangle(
        [(0, 0), (size * scale - 1, size * scale - 1)], radius=radius * scale, fill=bg
    )
    inset = 0.25 * size * scale
    thickness = max(1, int(bar_width * size * scale))
    for top, bottom in bars:
        draw.rounded_rectangle(
            [(inset, top * size * scale), (size * scale - inset, bottom * size * scale)],
            radius=thickness // 2,
            fill=bar_color,
        )
    return big.resize((size, size), Image.LANCZOS)


def main():
    # favicon.ico: 16 and 32 px
    ico_sizes = [(16, 16), (32, 32)]
    frames = [rounded(32, 6, ACCENT, LIGHT)]
    frames[0].save(ROOT / "favicon.ico", sizes=ico_sizes, format="ICO")

    rounded(180, 34, ACCENT, LIGHT).save(ROOT / "apple-touch-icon.png")

    # Open Graph card
    width, height = 1200, 630
    card = Image.new("RGB", (width, height), LIGHT)
    draw = ImageDraw.Draw(card)

    font_path = Path("/tmp/InterVariable.ttf")
    bold_path = font_path

    def font(size):
        if font_path.exists():
            return ImageFont.truetype(str(font_path), size)
        return ImageFont.load_default()

    mark = rounded(64, 12, ACCENT, LIGHT)
    card.paste(mark, (96, 96), mark)

    draw.text((176, 104), "Finance Calculators", font=font(30), fill=INK)
    draw.text((96, 236), "Loans, savings, investing", font=font(58), fill=INK)
    draw.text((96, 308), "and everyday prices.", font=font(58), fill=INK)
    draw.text(
        (96, 410),
        "Twelve calculators. The formula, a worked example",
        font=font(26),
        fill=MUTED,
    )
    draw.text((96, 448), "and a result that updates as you type.", font=font(26), fill=MUTED)
    draw.line([(96, 540), (1104, 540)], fill=BORDER, width=2)
    draw.text((96, 560), "free \u00b7 no accounts \u00b7 no trackers", font=font(22), fill=MUTED)

    card.save(ROOT / "assets" / "og-image.png", optimize=True)

    (ROOT / "favicon.svg").write_text(
        """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="Finance Calculators">
  <rect width="32" height="32" rx="6" fill="#0E7C66"/>
  <rect x="8" y="9.5" width="16" height="2" rx="1" fill="#FAFAF8"/>
  <rect x="8" y="15" width="16" height="2" rx="1" fill="#FAFAF8"/>
  <rect x="8" y="20.5" width="9" height="2" rx="1" fill="#FAFAF8"/>
</svg>
""",
        encoding="utf-8",
    )
    print("wrote favicon.ico, favicon.svg, apple-touch-icon.png, assets/og-image.png")


if __name__ == "__main__":
    main()
