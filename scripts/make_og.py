#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Formcheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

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

PAPER = (244, 244, 241)
CARD = (255, 255, 255)
INK = (20, 24, 27)
INK2 = (35, 42, 48)
MUT = (75, 83, 90)
FAINT = (93, 90, 82)
RULE = (216, 216, 209)
BLUE = (31, 61, 92)
RED = (176, 58, 46)
PALE = (157, 180, 202)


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


def draw_mark(img: Image.Image, x: int, y: int, w: int, h: int, scale: float) -> None:
    """관인 청색 바탕 위에 흰 종이 한 장, 오른쪽 아래에 주홍 교정 표시."""
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x, y, x + w, y + h], radius=int(12 * scale), fill=BLUE)
    pad = 13 * scale
    d.rectangle([x + pad, y + pad, x + w - pad, y + h - pad], fill=(252, 252, 250))
    d.rectangle([x + pad, y + pad * 1.9, x + w - pad, y + pad * 2.3], fill=PALE)
    for i in range(3):
        yy = y + pad * 3.2 + i * 9 * scale
        d.line([x + pad * 1.6, yy, x + w - pad * 2.4, yy], fill=(150, 152, 148), width=max(1, int(1.6 * scale)))
    cx, cy = x + w - pad * 2.2, y + h - pad * 2.4
    r = 8 * scale
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=RED)


def icons() -> None:
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Formcheck">\n'
        '<rect width="64" height="64" rx="13" fill="#1f3d5c"/>\n'
        '<rect x="15" y="12" width="30" height="40" fill="#fcfcfa"/>\n'
        '<rect x="15" y="16" width="30" height="4" fill="#9db4ca"/>\n'
        '<path d="M20 28h20M20 34h20M20 40h12" stroke="#969894" stroke-width="1.6"/>\n'
        '<path d="M42 44l6-6" stroke="#b03a2e" stroke-width="3" stroke-linecap="round"/>\n'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        draw_mark(img, 0, 0, size, size, size / 64)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(233, 233, 227), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(233, 233, 227), width=1)
    d.rectangle([0, 0, W, 10], fill=BLUE)

    mark = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    draw_mark(mark, 0, 0, 64, 64, 1.0)
    img.paste(mark, (64, 54), mark)
    d.text((136, 58), "Formcheck", font=serif_b(40), fill=INK)
    d.text((138, 104), "공문서 서식·표기 점검 · official document form", font=sans(19), fill=MUT)

    d.text((64, 170), "공문 한 장,", font=serif_b(56), fill=INK)
    d.text((64, 240), "서식부터 맞춘다", font=serif_b(56), fill=INK)
    d.text((64, 330), "항목 부호 · 날짜 · 금액 · 붙임 · 끝 표시 · 문장을", font=sans(23), fill=INK2)
    d.text((64, 366), "줄 번호로 짚고, 고친 미리보기와", font=sans(23), fill=INK2)
    d.text((64, 402), "결재 전 점검표를 만듭니다.", font=sans(23), fill=INK2)

    d.rounded_rectangle([784, 146, 1136, 486], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((816, 172), "표본 · 한빛시 공고 2026-118", font=sans_b(19), fill=INK)
    d.rounded_rectangle([816, 208, 892, 288], radius=12, fill=(247, 226, 222), outline=RED, width=2)
    d.text((838, 226), "F", font=serif_b(42), fill=RED)
    d.text((912, 216), "58.0", font=serif_b(54), fill=BLUE)
    d.text((1044, 248), "/ 100", font=mono(21), fill=FAINT)
    rows = [("항목 단계 건너뜀", "1곳"), ("날짜 표기", "2곳"), ("끝 표시", "1곳")]
    y = 316
    for k, v in rows:
        d.text((816, y), k, font=sans(19), fill=INK2)
        d.text((1040, y), v, font=sans_b(19), fill=RED)
        d.line([816, y + 33, 1106, y + 33], fill=RULE, width=1)
        y += 46
    d.text((816, 444), "21 lines · 12 findings · 18 items", font=mono(16), fill=MUT)

    d.text((64, 536), "changgi.github.io/formcheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
