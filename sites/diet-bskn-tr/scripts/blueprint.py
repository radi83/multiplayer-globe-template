"""Fotoğraflardan birebir aynı kadrajda siyah-beyaz ve teknik çizim (blueprint) versiyonları üretir.

Kullanım: python3 blueprint.py <kaynak_klasör> <hedef_klasör> [isim ...]
Kaynakta <isim>-1800.webp (giriş için varsa <isim>-2800.webp) aranır.
Her isim için <isim>-bw-{genişlik}.webp ve (şeması tanımlıysa) <isim>-bp-{genişlik}.webp yazar.
Çizim ölçeksizdir ve temsilidir; üzerindeki ölçü çizgileri sayı taşımaz.
"""
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BP_BG = np.array([0x86, 0x58, 0x24], np.float32)  # BGR: #245886
LINE = np.array([255, 255, 255], np.float32)
FONT_M = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
FONT_S = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
W = 1600  # çizim koordinatları bu genişliğe göre

# Her şema: başlık, pafta no, notlar ve çizim öğeleri (1600 px genişlikteki koordinatlarla).
SHEETS = {
    "hero": {
        "title": "KAHVALTI TABAĞI",
        "sheet": 1,
        "detail": "high",
        "notes": ["Tabağın tabanı sebze ve yeşillik.", "Protein: yumurta.", "Çizim temsilidir, ölçeksizdir."],
        "centers": [((800, 576), 328), ((344, 304), 118)],
        "dims": [("h", (472, 1128), 205, "Ø TABAK"), ("v", (186, 422), 150, "Ø")],
        "callouts": [
            ((784, 464), (1190, 470), "YUMURTA · PROTEİN"),
            ((830, 330), (1190, 560), "YEŞİLLİK · LİF"),
            ((660, 690), (1190, 650), "KUŞKONMAZ · SEBZE"),
            ((990, 372), (1190, 380), "ÇATAL · BIÇAK"),
            ((344, 304), (70, 540), "FİNCAN · İÇECEK", "r"),
        ],
        "radius": ((800, 576), 328, 230),
    },
    "bread": {
        "title": "RAFİNE KARBONHİDRAT",
        "sheet": 2,
        "notes": ["Rafine un ve şeker tabağın merkezinden çıkar.", "Çizim temsilidir, ölçeksizdir."],
        "centers": [],
        "dims": [("h", (48, 1552), 850, "UZUNLUK")],
        "callouts": [((520, 420), (420, 170), "KABUK"), ((1000, 560), (1150, 170), "KESİK İZİ")],
        "section": ((800, 240), (800, 840), "B"),
    },
    "tomato": {
        "title": "SEBZE",
        "sheet": 3,
        "notes": ["Nişastası düşük sebzeler tabanı oluşturur.", "Çizim temsilidir, ölçeksizdir."],
        "centers": [((811, 608), 341)],
        "dims": [("v", (267, 949), 400, "Ø")],
        "callouts": [((790, 200), (1150, 150), "SAP"), ((700, 700), (330, 300), "GÖVDE · LİF")],
        "radius": ((811, 608), 341, 320),
    },
    "salmon": {
        "title": "PROTEİN · SOMON",
        "sheet": 4,
        "notes": ["Yeterli protein tokluğun temelidir.", "Çizim temsilidir, ölçeksizdir."],
        "centers": [((864, 456), 60)],
        "dims": [("h", (96, 1488), 1150, "KESİT")],
        "callouts": [((864, 456), (1250, 160), "OMURGA"), ((720, 480), (1250, 250), "KAS DOKUSU"), ((1450, 760), (1250, 950), "DERİ · YAĞ")],
        "section": ((300, 160), (1420, 920), "C"),
    },
    "avocado": {
        "title": "DOĞAL YAĞ · AVOKADO",
        "sheet": 5,
        "notes": ["Doğal yağ planlanan bir bileşendir.", "Çizim temsilidir, ölçeksizdir."],
        "centers": [((773, 1169), 190)],
        "dims": [("v", (552, 1656), 330, "BOY"), ("h", (432, 1056), 1765, "EN")],
        "callouts": [((773, 1169), (1180, 1000), "ÇEKİRDEK"), ((620, 820), (1180, 760), "MEYVE ETİ"), ((1368, 1836), (1180, 2080), "BÜTÜN MEYVE")],
        "section": ((744, 470), (744, 1690), "D"),
    },
}


def bw(img: np.ndarray) -> np.ndarray:
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    g = g * g * (3 - 2 * g) * 0.55 + g * 0.45
    return (np.clip(g, 0, 1) * 255).astype(np.uint8)


def line_art(img: np.ndarray, detail: str) -> np.ndarray:
    h, w = img.shape[:2]
    work = 1600 if detail == "high" else 800
    small = cv2.resize(img, (work, round(h * work / w)), interpolation=cv2.INTER_AREA)
    if detail == "high":
        flat = cv2.pyrMeanShiftFiltering(small, 7, 20)
        flat = cv2.bilateralFilter(flat, 7, 40, 5)
        clip_lim, lo, hi, min_area, xw = 2.4, 0.6, 1.4, 30, 0.45
    else:
        flat = cv2.pyrMeanShiftFiltering(small, 14, 38)
        flat = cv2.bilateralFilter(flat, 9, 50, 7)
        clip_lim, lo, hi, min_area, xw = 2.2, 0.95, 1.9, 70, 0.22
    gray = cv2.cvtColor(flat, cv2.COLOR_BGR2GRAY)
    eq = cv2.createCLAHE(clipLimit=clip_lim, tileGridSize=(6, 6)).apply(gray)
    v = float(np.median(eq))
    edges = cv2.Canny(eq, int(max(18, lo * v)), int(min(255, hi * v + 50)))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(edges, 8)
    keep = np.isin(lab, np.where(stats[:, cv2.CC_STAT_AREA] >= min_area)[0][1:]).astype(np.float32)
    f = eq.astype(np.float32) / 255
    s1 = 1.0 if detail == "high" else 1.4
    d = cv2.GaussianBlur(f, (0, 0), s1) - 0.99 * cv2.GaussianBlur(f, (0, 0), s1 * 1.7)
    xdog = 1 - np.clip(1 + np.tanh(30 * (d - 0.010)), 0, 1)
    art = np.maximum(keep, xdog * xw)
    art = cv2.resize(art, (w, h), interpolation=cv2.INTER_LINEAR)
    return np.clip(art * 1.15, 0, 1)


class Pen:
    """Teknik çizim öğeleri; koordinatlar 1600 genişliğe göre verilir, s ile ölçeklenir."""

    def __init__(self, im: Image.Image):
        self.d = ImageDraw.Draw(im, "RGBA")
        self.s = im.width / W
        self.f = {k: ImageFont.truetype(FONT_M, max(9, round(v * self.s))) for k, v in {"xs": 15, "s": 18, "m": 22}.items()}
        self.fb = {k: ImageFont.truetype(FONT_S, max(10, round(v * self.s))) for k, v in {"s": 18, "m": 24, "l": 34}.items()}
        self.c = (255, 255, 255, 235)
        self.c2 = (255, 255, 255, 150)

    def P(self, p):
        return (p[0] * self.s, p[1] * self.s)

    def wd(self, w):
        return max(1, round(w * self.s))

    def line(self, a, b, fill=None, width=1.6):
        self.d.line([self.P(a), self.P(b)], fill=fill or self.c, width=self.wd(width))

    def dashed(self, a, b, dash=14, gap=8, dot=False, fill=None):
        (x1, y1), (x2, y2) = a, b
        L = math.hypot(x2 - x1, y2 - y1)
        ux, uy = (x2 - x1) / L, (y2 - y1) / L
        t = 0.0
        while t < L:
            e = min(L, t + dash)
            self.line((x1 + ux * t, y1 + uy * t), (x1 + ux * e, y1 + uy * e), fill=fill or self.c2, width=1.3)
            t = e + gap
            if dot and t < L:
                self.line((x1 + ux * t, y1 + uy * t), (x1 + ux * (t + 2), y1 + uy * (t + 2)), fill=fill or self.c2, width=1.3)
                t += 2 + gap

    def arrow(self, tip, frm, size=14):
        ang = math.atan2(tip[1] - frm[1], tip[0] - frm[0])
        pts = [tip] + [(tip[0] + size * math.cos(ang + da), tip[1] + size * math.sin(ang + da)) for da in (2.7, -2.7)]
        self.d.polygon([self.P(p) for p in pts], fill=self.c)

    def text(self, p, t, font, anchor="la", fill=None):
        self.d.text(self.P(p), t, font=font, fill=fill or self.c, anchor=anchor)

    def boxed_text(self, p, t, font, anchor="mm"):
        bb = self.d.textbbox(self.P(p), t, font=font, anchor=anchor)
        pad = 5 * self.s
        self.d.rectangle([bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad], fill=(36, 88, 134, 255))
        self.d.text(self.P(p), t, font=font, fill=self.c, anchor=anchor)

    def circle(self, c, r, fill=None):
        self.d.ellipse([*self.P((c[0] - r, c[1] - r)), *self.P((c[0] + r, c[1] + r))], outline=self.c, width=self.wd(2), fill=fill)

    def center_mark(self, c, r):
        x, y = c
        self.line((x - 16, y), (x + 16, y))
        self.line((x, y - 16), (x, y + 16))
        self.dashed((x - r - 36, y), (x - 22, y), dot=True)
        self.dashed((x + 22, y), (x + r + 36, y), dot=True)
        self.dashed((x, y - r - 36), (x, y - 22), dot=True)
        self.dashed((x, y + 22), (x, y + r + 36), dot=True)

    def dim(self, kind, span, at, label):
        a, b = span
        if kind == "h":
            p1, p2 = (a, at), (b, at)
            for xx in (a, b):
                self.line((xx, at - 30), (xx, at + 12), fill=self.c2, width=1.2)
        else:
            p1, p2 = (at, a), (at, b)
            for yy in (a, b):
                self.line((at - 12, yy), (at + 30, yy), fill=self.c2, width=1.2)
        self.line(p1, p2, width=1.4)
        self.arrow(p1, p2)
        self.arrow(p2, p1)
        if label:
            self.boxed_text(((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2), label, self.f["s"])

    def callout(self, i, target, label_pos, text, side=None):
        tx, ty = target
        lx, ly = label_pos
        self.circle((tx, ty), 6)
        right = lx >= tx if side is None else side == "r"
        R = 19
        if side is None:
            elbow = (lx - 40, ly) if right else (lx + 40, ly)
            cx = lx + R if right else lx - R
        else:  # balon hedefin altında/yanında; metin belirtilen yöne
            elbow = (lx + R, ly - 60)
            cx = lx + R
        self.line((tx, ty), elbow, width=1.2)
        self.line(elbow, (cx, ly - R) if side else (lx, ly), width=1.2)
        self.circle((cx, ly), R, fill=(36, 88, 134, 255))
        self.text((cx, ly + 1), str(i), self.fb["s"], anchor="mm")
        if right:
            self.text((cx + R + 12, ly), text, self.f["m"], anchor="lm")
        else:
            self.text((cx - R - 12, ly), text, self.f["m"], anchor="rm")

    def section(self, a, b, letter):
        self.dashed(a, b, dash=34, gap=10, dot=True, fill=(255, 255, 255, 170))
        for p, q in ((a, b), (b, a)):
            ang = math.atan2(q[1] - p[1], q[0] - p[0])
            nx, ny = -math.sin(ang), math.cos(ang)
            tail = (p[0] + nx * 44, p[1] + ny * 44)
            self.line(p, tail, width=2.4)
            self.line(tail, (tail[0] + math.cos(ang) * 22, tail[1] + math.sin(ang) * 22), width=2.4)
            self.arrow((tail[0] + math.cos(ang) * 34, tail[1] + math.sin(ang) * 34), tail, size=16)
            self.text((p[0] - nx * 26, p[1] - ny * 26), letter, self.fb["l"], anchor="mm")

    def radius(self, c, r, deg):
        a = math.radians(deg)
        e = (c[0] + math.cos(a) * r, c[1] - math.sin(a) * r)
        self.line(c, e, width=1.2)
        self.arrow(e, c)
        self.boxed_text(((c[0] + e[0]) / 2, (c[1] + e[1]) / 2), "R", self.f["s"])


def frame(pen: Pen, sheet: dict, h: float) -> None:
    w, m = W, 34
    c, c2 = pen.c, pen.c2
    pen.d.rectangle([*pen.P((m, m)), *pen.P((w - m, h - m))], outline=c, width=pen.wd(2.4))
    pen.d.rectangle([*pen.P((m + 10, m + 10)), *pen.P((w - m - 10, h - m - 10))], outline=c2, width=1)
    cols, rows = 8, max(4, round(h / 260))
    for i in range(cols):
        x = m + (w - 2 * m) * (i + 0.5) / cols
        for y in (m + 5, h - m - 5):
            pen.text((x, y), "ABCDEFGH"[i], pen.f["xs"], anchor="mm", fill=c2)
        if i:
            xx = m + (w - 2 * m) * i / cols
            pen.line((xx, m), (xx, m + 10), fill=c2, width=1)
            pen.line((xx, h - m - 10), (xx, h - m), fill=c2, width=1)
    for j in range(rows):
        y = m + (h - 2 * m) * (j + 0.5) / rows
        for x in (m + 5, w - m - 5):
            pen.text((x, y), str(j + 1), pen.f["xs"], anchor="mm", fill=c2)
        if j:
            yy = m + (h - 2 * m) * j / rows
            pen.line((m, yy), (m + 10, yy), fill=c2, width=1)
            pen.line((w - m - 10, yy), (w - m, yy), fill=c2, width=1)

    fill = (36, 88, 134, 215)
    # Başlık bloğu (sağ alt)
    bw_, bh = 470, 172
    x0, y0 = w - m - 10 - bw_, h - m - 10 - bh
    pen.d.rectangle([*pen.P((x0, y0)), *pen.P((w - m - 10, h - m - 10))], outline=c, width=pen.wd(2), fill=fill)
    pen.line((x0, y0 + 66), (w - m - 10, y0 + 66), width=1.2)
    pen.line((x0, y0 + 119), (w - m - 10, y0 + 119), width=1.2)
    pen.line((x0 + 235, y0 + 66), (x0 + 235, h - m - 10), width=1.2)
    pen.text((x0 + 16, y0 + 12), "TEKNİK ÇİZİM", pen.f["xs"], fill=c2)
    pen.text((x0 + 16, y0 + 32), sheet["title"], pen.fb["m"])
    for col, (k1, v1, k2, v2) in enumerate(
        (("PROJE", "BESLENME DÜZENİ", "ÖLÇEK", "ÖLÇEKSİZ · TEMSİLİ"), ("PAFTA", f"{sheet['sheet']:02d} / 05", "KAYNAK", "DIET.BSKN.TR"))
    ):
        xx = x0 + 16 + col * 235
        pen.text((xx, y0 + 74), k1, pen.f["xs"], fill=c2)
        pen.text((xx, y0 + 92), v1, pen.f["xs"])
        pen.text((xx, y0 + 127), k2, pen.f["xs"], fill=c2)
        pen.text((xx, y0 + 145), v2, pen.f["xs"])
    # Revizyon tablosu (sol üst)
    rx, ry, rw = m + 24, m + 30, 380
    pen.d.rectangle([*pen.P((rx, ry)), *pen.P((rx + rw, ry + 78))], outline=c2, width=1, fill=fill)
    pen.line((rx, ry + 26), (rx + rw, ry + 26), fill=c2, width=1)
    for xx in (rx + 60, rx + 170):
        pen.line((xx, ry), (xx, ry + 78), fill=c2, width=1)
    for xx, t in ((rx + 10, "REV"), (rx + 70, "TARİH"), (rx + 180, "AÇIKLAMA")):
        pen.text((xx, ry + 7), t, pen.f["xs"], fill=c2)
    for xx, t in ((rx + 10, "A"), (rx + 70, "14.12.2026"), (rx + 180, "İLK ÇİZİM")):
        pen.text((xx, ry + 38), t, pen.f["xs"])
    for xx, t in ((rx + 10, "B"), (rx + 70, "—"), (rx + 180, "KİŞİYE ÖZEL PLAN")):
        pen.text((xx, ry + 58), t, pen.f["xs"], fill=c2)
    # Notlar (sol alt)
    notes = sheet.get("notes", [])
    nh = 34 + 24 * len(notes)
    nx, ny = m + 24, h - m - 24 - nh
    pen.d.rectangle([*pen.P((nx, ny)), *pen.P((nx + 470, ny + nh))], outline=c2, width=1, fill=fill)
    pen.text((nx + 12, ny + 10), "NOTLAR", pen.f["xs"], fill=c2)
    for k, t in enumerate(notes):
        pen.text((nx + 12, ny + 32 + 24 * k), f"{k + 1}. {t}", pen.f["xs"])


def blueprint(img: np.ndarray, sheet: dict) -> np.ndarray:
    h, w = img.shape[:2]
    out = np.empty((h, w, 3), np.float32)
    out[:] = BP_BG
    yy, xx = np.mgrid[0:h, 0:w]
    vig = 1 - 0.2 * (((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    out *= np.clip(vig, 0.72, 1)[..., None]
    grid = np.zeros((h, w), np.float32)
    step = max(8, round(24 * w / W))
    grid[:, ::step] = 0.07
    grid[::step, :] = 0.07
    grid[:, :: step * 5] = 0.15
    grid[:: step * 5, :] = 0.15
    out = out * (1 - grid[..., None]) + LINE * grid[..., None]
    art = line_art(img, sheet.get("detail", "normal"))
    out = out * (1 - art[..., None] * 0.92) + LINE * (art[..., None] * 0.92)
    pil = Image.fromarray(cv2.cvtColor(out.astype(np.uint8), cv2.COLOR_BGR2RGB))
    pen = Pen(pil)
    for c, r in sheet.get("centers", []):
        pen.center_mark(c, r)
    if "radius" in sheet:
        pen.radius(*sheet["radius"])
    if "section" in sheet:
        pen.section(*sheet["section"])
    for d in sheet.get("dims", []):
        pen.dim(*d)
    for i, co in enumerate(sheet.get("callouts", []), 1):
        pen.callout(i, *co)
    frame(pen, sheet, h * W / w)
    return np.array(pil)


def save(arr: np.ndarray, base: Path, mode: str, widths) -> None:
    im = Image.fromarray(arr, mode)
    for wpx in widths:
        r = im.copy()
        r.thumbnail((wpx, wpx * 3), Image.LANCZOS)
        r.save(f"{base}-{wpx}.webp", "WEBP", quality=66 if wpx > 1600 else 64, method=6)


def main() -> None:
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    dst.mkdir(parents=True, exist_ok=True)
    for n in sys.argv[3:]:
        big = src / f"{n}-2800.webp"
        path = big if big.exists() else src / f"{n}-1800.webp"
        img = cv2.imread(str(path))
        h, w = img.shape[:2]
        out_w = 2400 if big.exists() else 1600
        img = cv2.resize(img, (out_w, round(h * out_w / w)), interpolation=cv2.INTER_AREA)
        widths = (2400, 1600, 800) if out_w == 2400 else (1600, 800)
        save(bw(img), dst / f"{n}-bw", "L", widths)
        if n in SHEETS:
            save(blueprint(img, SHEETS[n]), dst / f"{n}-bp", "RGB", widths)
        print("ok", n, out_w)


if __name__ == "__main__":
    main()
