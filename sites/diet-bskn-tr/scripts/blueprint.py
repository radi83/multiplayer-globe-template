"""Fotoğraflardan birebir aynı kadrajda siyah-beyaz ve blueprint versiyonları üretir.

Kullanım: python3 blueprint.py <kaynak_klasör> <hedef_klasör> [isim ...]
Her isim için <isim>-bw-{1600,800}.webp ve <isim>-bp-{1600,800}.webp yazar.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BP_BG = np.array([0x86, 0x58, 0x24], np.float32)  # BGR: #245886 klasik blueprint mavisi
LINE = np.array([255, 255, 255], np.float32)
FONT = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"

LABELS = {
    "hero": "KAHVALTI TABAĞI",
    "bread": "RAFİNE KARBONHİDRAT",
    "tomato": "SEBZE",
    "salmon": "PROTEİN · SOMON",
    "avocado": "DOĞAL YAĞ · AVOKADO",
}


def bw(img: np.ndarray) -> np.ndarray:
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    # Hafif S eğrisi: siyahlar derin, orta tonlar açık.
    g = np.clip(g, 0, 1)
    g = g * g * (3 - 2 * g) * 0.55 + g * 0.45
    return (g * 255).astype(np.uint8)


def line_art(img: np.ndarray) -> np.ndarray:
    h, w = img.shape[:2]
    small = cv2.resize(img, (800, round(h * 800 / w)), interpolation=cv2.INTER_AREA)
    # Yüzey dokusunu bastır: renk bölgelerini düzleştir, sadece formlar kalsın.
    flat = cv2.pyrMeanShiftFiltering(small, 14, 38)
    flat = cv2.bilateralFilter(flat, 9, 50, 7)
    gray = cv2.cvtColor(flat, cv2.COLOR_BGR2GRAY)
    clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(6, 6))
    eq = clahe.apply(gray)
    v = float(np.median(eq))
    edges = cv2.Canny(eq, int(max(24, 0.95 * v)), int(min(255, 1.9 * v + 55)))
    # Kısa kırıntıları at: küçük bağlı bileşenleri sil.
    n, lab, stats, _ = cv2.connectedComponentsWithStats(edges, 8)
    keep = np.zeros_like(edges)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= 70:
            keep[lab == i] = 255
    # İnce iç detay için hafif XDoG (düz görüntüden)
    f = eq.astype(np.float32) / 255
    d = cv2.GaussianBlur(f, (0, 0), 1.4) - 0.99 * cv2.GaussianBlur(f, (0, 0), 2.4)
    xdog = 1 - np.clip(1 + np.tanh(30 * (d - 0.012)), 0, 1)
    art = np.maximum(keep.astype(np.float32) / 255, xdog * 0.22)
    art = cv2.resize(art, (w, h), interpolation=cv2.INTER_LINEAR)
    return np.clip(art * 1.15, 0, 1)


def blueprint(img: np.ndarray, label: str, idx: int) -> np.ndarray:
    h, w = img.shape[:2]
    out = np.empty((h, w, 3), np.float32)
    out[:] = BP_BG
    # Hafif vinyet
    yy, xx = np.mgrid[0:h, 0:w]
    vig = 1 - 0.22 * (((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    out *= np.clip(vig, 0.7, 1)[..., None]
    # Izgara
    grid = np.zeros((h, w), np.float32)
    minor, major = 24, 120
    grid[:, ::minor] = 0.07
    grid[::minor, :] = 0.07
    grid[:, ::major] = 0.16
    grid[::major, :] = 0.16
    out = out * (1 - grid[..., None]) + LINE * grid[..., None]
    # Çizgiler
    art = line_art(img)
    out = out * (1 - art[..., None] * 0.92) + LINE * (art[..., None] * 0.92)
    pil = Image.fromarray(cv2.cvtColor(out.astype(np.uint8), cv2.COLOR_BGR2RGB))
    d = ImageDraw.Draw(pil, "RGBA")
    m = 30
    white = (255, 255, 255, 200)
    d.rectangle([m, m, w - m, h - m], outline=white, width=2)
    for cx, cy in [(m, m), (w - m, m), (m, h - m), (w - m, h - m)]:
        d.line([cx - 14, cy, cx + 14, cy], fill=white, width=2)
        d.line([cx, cy - 14, cx, cy + 14], fill=white, width=2)
    # Ölçü çizgisi (üst)
    y = m + 26
    d.line([m + 60, y, w - m - 60, y], fill=(255, 255, 255, 140), width=1)
    for x in (m + 60, w - m - 60):
        d.line([x, y - 8, x, y + 8], fill=(255, 255, 255, 160), width=1)
    # Başlık bloğu (sağ alt)
    f1 = ImageFont.truetype(FONT, 22)
    f2 = ImageFont.truetype(FONT, 15)
    bw_, bh = 360, 92
    x0, y0 = w - m - bw_, h - m - bh
    d.rectangle([x0, y0, w - m, h - m], outline=white, width=2, fill=(36, 88, 134, 170))
    d.line([x0, y0 + 52, w - m, y0 + 52], fill=white, width=1)
    d.text((x0 + 16, y0 + 15), label, font=f1, fill=(255, 255, 255, 235))
    d.text((x0 + 16, y0 + 64), f"ŞEMA {idx:02d}  ·  ÖLÇEK 1:1  ·  DIET.BSKN.TR", font=f2, fill=(255, 255, 255, 190))
    return np.array(pil)


def save(arr: np.ndarray, base: Path, mode: str) -> None:
    im = Image.fromarray(arr, mode)
    for wpx, q in ((1600, 64), (800, 62)):
        r = im.copy()
        r.thumbnail((wpx, wpx * 3))
        r.save(f"{base}-{wpx}.webp", "WEBP", quality=q, method=6)


def main() -> None:
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    names = sys.argv[3:]
    dst.mkdir(parents=True, exist_ok=True)
    for i, n in enumerate(names, 1):
        img = cv2.imread(str(src / f"{n}-1800.webp"))
        h, w = img.shape[:2]
        img = cv2.resize(img, (1600, round(h * 1600 / w)), interpolation=cv2.INTER_AREA)
        save(bw(img), dst / f"{n}-bw", "L")
        if n in LABELS:
            save(blueprint(img, LABELS[n], i), dst / f"{n}-bp", "RGB")
        print("ok", n)


if __name__ == "__main__":
    main()
