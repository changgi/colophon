#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Colophon 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Colophon">\n'
    '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
    '<rect x="15" y="11" width="34" height="42" rx="3" fill="#f6f3e9"/>\n'
    '<rect x="21" y="19" width="22" height="3.4" rx="1.7" fill="#22304d"/>\n'
    '<rect x="21" y="27" width="14" height="3.4" rx="1.7" fill="#8a8f9c"/>\n'
    '<rect x="21" y="35" width="18" height="3.4" rx="1.7" fill="#8a8f9c"/>\n'
    '<circle cx="41" cy="44" r="7.4" fill="none" stroke="#a13f26" stroke-width="2.6"/>\n'
    '<path d="M37.5 44l2.6 2.6 4.6-5" stroke="#a13f26" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>\n'
    "</svg>\n"
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        d.rounded_rectangle([15 * s, 11 * s, 49 * s, 53 * s], radius=max(1, int(3 * s)), fill=(246, 243, 233))
        d.rectangle([21 * s, 19 * s, 43 * s, 22.4 * s], fill=(34, 48, 77))
        d.rectangle([21 * s, 27 * s, 35 * s, 30.4 * s], fill=(138, 143, 156))
        d.rectangle([21 * s, 35 * s, 39 * s, 38.4 * s], fill=(138, 143, 156))
        d.ellipse([33.6 * s, 36.6 * s, 48.4 * s, 51.4 * s], outline=(161, 63, 38), width=max(1, int(2.6 * s)))
        mode = "RGB"
        img = img.convert(mode) if False else img
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rounded_rectangle([75, 62, 107, 100], radius=3, fill=(246, 243, 233))
    d.rectangle([80, 70, 102, 74], fill=NAVY)
    d.rectangle([80, 79, 94, 83], fill=(138, 143, 156))
    d.rectangle([80, 88, 98, 92], fill=(138, 143, 156))
    d.ellipse([92, 84, 113, 105], outline=SIGNAL, width=3)
    d.text((136, 50), "Colophon", font=serif_b(40), fill=INK)
    d.text((138, 106), "간행물 발간등록 판정 · publication registration", font=sans(17), fill=MUT)

    d.text((64, 168), "발간한 간행물은", font=serif_b(52), fill=INK)
    d.text((64, 234), "등록됐는가", font=serif_b(52), fill=INK)
    d.text((64, 330), "발간등록번호 네 마디·발간주기 기호·ISBN/ISSN·세 곳 송부를", font=sans(22), fill=INK2)
    d.text((64, 366), "여덟 신호로 판정하고, 어긋난 행과 늦은 송부를 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 한빛공원관리공단 2025년", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(245, 237, 214), outline=AMBER, width=2)
    d.text((794, 206), "C", font=serif_b(40), fill=AMBER)
    d.text((866, 196), "66.0", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.43, "bad"), (2, 0.72, "mid"), (3, 0.88, "ok"), (4, 0.80, "mid"),
            (5, 0.62, "mid"), (6, 0.55, "bad"), (7, 0.74, "mid"), (8, 0.66, "mid"),
            (9, 0.86, "mid"), (10, 0.70, "mid"), (11, 0.52, "bad"), (12, 0.90, "ok")]
    y = 288
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 9], radius=4, fill=TRACK)
        col = SIGNAL if kind == "bad" else AMBER if kind == "mid" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 9], radius=4, fill=col)
        y += 15
    d.text((770, 474), "번호 11.7/20 · 송부 10.8/15 · 지적 17건", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/colophon · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
