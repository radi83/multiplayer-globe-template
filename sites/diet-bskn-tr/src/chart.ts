/**
 * Temsili gün boyu şeması: kan şekeri, insülin ve açlık hissi.
 * Değerler fizyolojik ölçüm değildir; yalnızca iki beslenme düzeninin dalga biçimini karşılaştırır.
 */
const NS = "http://www.w3.org/2000/svg";
const T0 = 7; // 07:00
const T1 = 23; // 23:00
const X0 = 70;
const X1 = 696;
const A = { top: 58, bottom: 262 }; // üst panel: kan şekeri + insülin
const B = { top: 318, bottom: 420 }; // alt panel: açlık hissi

const g = (t: number, mu: number, s: number) => Math.exp(-((t - mu) ** 2) / (2 * s * s));
const MEALS_HIGH = [8, 13, 16.4, 19.5]; // 16:24 atıştırma, düşüşün ardından
const MEALS_LOW = [8, 13, 19.5];

export type SeriesKey = "gH" | "gL" | "iH" | "iL" | "hH" | "hL";

const fn: Record<SeriesKey, (t: number) => number> = {
  gH: (t) => MEALS_HIGH.reduce((v, m, i) => v + (i === 2 ? 0.55 : 1) * (0.78 * g(t, m + 0.7, 0.5) - 0.42 * g(t, m + 2.1, 0.55)), 0.42),
  gL: (t) => MEALS_LOW.reduce((v, m) => v + 0.16 * g(t, m + 0.9, 0.85), 0.42),
  iH: (t) => MEALS_HIGH.reduce((v, m, i) => v + (i === 2 ? 0.5 : 0.9) * g(t, m + 1.0, 0.6), 0.08),
  iL: (t) => MEALS_LOW.reduce((v, m) => v + 0.26 * g(t, m + 1.1, 0.85), 0.08),
  hH: (t) => Math.min(1, Math.max(0, MEALS_HIGH.reduce((v, m, i) => v - (i === 2 ? 0.4 : 0.6) * g(t, m + 0.6, 0.5) + (i === 2 ? 0.25 : 0.52) * g(t, m + 2.2, 0.6), 0.45))),
  hL: (t) => Math.min(1, Math.max(0, MEALS_LOW.reduce((v, m) => v - 0.28 * g(t, m + 0.8, 0.9) + 0.14 * g(t, m + 3.4, 1.1), 0.34))),
};

const META: Record<SeriesKey, { label: string; panel: typeof A; cls: string }> = {
  gH: { label: "Kan şekeri · yüksek karbonhidrat", panel: A, cls: "s-gH" },
  gL: { label: "Kan şekeri · dengeli", panel: A, cls: "s-gL" },
  iH: { label: "İnsülin · yüksek karbonhidrat", panel: A, cls: "s-iH" },
  iL: { label: "İnsülin · dengeli", panel: A, cls: "s-iL" },
  hH: { label: "Açlık hissi · yüksek karbonhidrat", panel: B, cls: "s-hH" },
  hL: { label: "Açlık hissi · dengeli", panel: B, cls: "s-hL" },
};
const KEYS = Object.keys(fn) as SeriesKey[];

const x = (t: number) => X0 + ((t - T0) / (T1 - T0)) * (X1 - X0);
const y = (v: number, p: typeof A) => p.bottom - Math.min(1.25, Math.max(0, v)) * ((p.bottom - p.top) / 1.25);

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.appendChild(e);
  return e;
}

function path(k: SeriesKey): string {
  const f = fn[k];
  const p = META[k].panel;
  let d = "";
  for (let t = T0; t <= T1 + 1e-6; t += 0.05) d += `${d ? "L" : "M"}${x(t).toFixed(1)} ${y(f(t), p).toFixed(1)}`;
  return d;
}

const hhmm = (t: number) => {
  const h = Math.floor(t);
  const m = Math.round((t - h) * 60 / 5) * 5;
  return `${String(h + Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

function trend(k: SeriesKey, t: number): string {
  const d = fn[k](Math.min(T1, t + 0.15)) - fn[k](Math.max(T0, t - 0.15));
  if (d > 0.03) return "↑ yükseliyor";
  if (d < -0.03) return "↓ düşüyor";
  return "→ dengede";
}

export interface Chart {
  /** 0–1: okuma çizgisinin konumu ve çizilmiş bölüm. */
  set(progress: number): void;
}

export function buildChart(svg: SVGSVGElement): Chart {
  svg.replaceChildren();
  const defs = el("defs", {}, svg);
  const clip = el("clipPath", { id: "chart-clip" }, defs);
  const clipRect = el("rect", { x: 0, y: 0, width: X1, height: 470 }, clip);

  // Paneller
  for (const [p, title] of [
    [A, "Kan şekeri ve insülin"],
    [B, "Açlık hissi"],
  ] as const) {
    el("rect", { x: X0, y: p.top - 6, width: X1 - X0, height: p.bottom - p.top + 6, class: "c-panel" }, svg);
    for (let i = 0; i <= 4; i++) {
      const yy = p.top + ((p.bottom - p.top) * i) / 4;
      el("line", { x1: X0, x2: X1, y1: yy, y2: yy, class: i === 4 ? "c-axis" : "c-grid" }, svg);
    }
    el("text", { x: X0, y: p.top - 16, class: "c-title" }, svg).textContent = title;
    el("text", { x: X0 - 12, y: p.top + 6, class: "c-ylab", "text-anchor": "end" }, svg).textContent = "yüksek";
    el("text", { x: X0 - 12, y: p.bottom, class: "c-ylab", "text-anchor": "end" }, svg).textContent = "düşük";
  }
  // Dengeli kan şekeri bandı
  el("rect", { x: X0, y: y(0.62, A), width: X1 - X0, height: y(0.36, A) - y(0.62, A), class: "c-band" }, svg);
  el("text", { x: X1 - 6, y: y(0.62, A) - 6, class: "c-ylab", "text-anchor": "end" }, svg).textContent = "dengeli aralık";

  // Saat ekseni
  for (let t = T0 + 1; t <= T1; t += 2) {
    el("line", { x1: x(t), x2: x(t), y1: B.bottom, y2: B.bottom + 6, class: "c-axis" }, svg);
    el("text", { x: x(t), y: B.bottom + 22, class: "c-xlab", "text-anchor": "middle" }, svg).textContent = `${String(t).padStart(2, "0")}:00`;
  }
  // Öğün işaretleri
  const meals: [number, string, boolean][] = [
    [8, "Kahvaltı", false],
    [13, "Öğle", false],
    [16.4, "Atıştırma*", true],
    [19.5, "Akşam", false],
  ];
  for (const [t, name, onlyHigh] of meals) {
    el("line", { x1: x(t), x2: x(t), y1: A.top - 6, y2: B.bottom, class: onlyHigh ? "c-meal c-meal--high" : "c-meal" }, svg);
    el("text", { x: x(t) + 5, y: A.top + 8, class: "c-meal-lab" }, svg).textContent = name;
  }

  // Seriler (okuma çizgisine kadar görünür)
  const series = el("g", { "clip-path": "url(#chart-clip)" }, svg);
  const hhArea = `${path("hH")}L${x(T1)} ${B.bottom}L${x(T0)} ${B.bottom}Z`;
  el("path", { d: hhArea, class: "c-area" }, series);
  for (const k of KEYS) el("path", { d: path(k), class: `c-line ${META[k].cls}` }, series);

  // Okuma çizgisi ve noktalar
  const head = el("g", { class: "c-head" }, svg);
  const headLine = el("line", { x1: 0, x2: 0, y1: A.top - 6, y2: B.bottom, class: "c-headline" }, head);
  const dots = Object.fromEntries(KEYS.map((k) => [k, el("circle", { r: 4, class: `c-dot ${META[k].cls}` }, head)])) as Record<SeriesKey, SVGCircleElement>;
  const timeBg = el("rect", { x: 0, y: B.bottom + 4, width: 52, height: 22, rx: 11, class: "c-timebg" }, head);
  const timeTx = el("text", { x: 0, y: B.bottom + 19, class: "c-time", "text-anchor": "middle" }, head);

  svg.setAttribute("viewBox", "0 0 720 452");

  const readout = el("text", { x: X1, y: 26, class: "c-readout", "text-anchor": "end" }, svg);

  return {
    set(progress: number) {
      const p = Math.min(1, Math.max(0, progress));
      const t = T0 + p * (T1 - T0);
      const hx = x(t);
      clipRect.setAttribute("width", String(hx));
      headLine.setAttribute("x1", String(hx));
      headLine.setAttribute("x2", String(hx));
      for (const k of KEYS) {
        dots[k].setAttribute("cx", String(hx));
        dots[k].setAttribute("cy", String(y(fn[k](t), META[k].panel)));
      }
      timeBg.setAttribute("x", String(hx - 26));
      timeTx.setAttribute("x", String(hx));
      timeTx.textContent = hhmm(t);
      readout.textContent = `${hhmm(t)}  ·  Kan şekeri, yüksek KH: ${trend("gH", t)}  ·  dengeli: ${trend("gL", t)}`;
      head.style.opacity = p <= 0.001 ? "0" : "1";
    },
  };
}
