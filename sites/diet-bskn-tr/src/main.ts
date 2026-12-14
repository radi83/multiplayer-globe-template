import "./style.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { buildChart, type Chart } from "./chart.ts";

const root = document.documentElement;
const KEY = "diet-motion";
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => gsap.utils.toArray<T>(s, el);

/** Hareket tercihi: işletim sistemi ayarı + sağ alttaki düğme (tek doğruluk kaynağı). */
function motionAllowed(): boolean {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {
    /* depolama kapalı olabilir */
  }
  if (stored === "off") return false;
  if (stored === "on") return true;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function setupToggle(on: boolean): void {
  const btn = $<HTMLButtonElement>(".motion-toggle");
  if (!btn) return;
  btn.hidden = false;
  btn.setAttribute("aria-pressed", String(!on));
  btn.textContent = on ? "Hareketi azalt" : "Hareketi aç";
  btn.addEventListener("click", () => {
    try {
      localStorage.setItem(KEY, on ? "off" : "on");
    } catch {
      /* yoksay */
    }
    location.reload();
  });
}

/** Üst şerit: giriş fotoğrafının üstündeyken saydam ve beyaz, sonra açık mavi zemin. */
function headerState(): void {
  const top = $(".top");
  const hero = $(".hero");
  if (!top || !hero) return;
  const io = new IntersectionObserver(([e]) => top.classList.toggle("is-solid", !e?.isIntersecting), {
    rootMargin: "-64px 0px 0px 0px",
  });
  io.observe(hero);
}

const C = 220;
const polar = (h: number, r: number) => {
  const a = (h / 24) * Math.PI * 2;
  return [C + Math.sin(a) * r, C - Math.cos(a) * r] as const;
};

/** Saat kadranı: dakika ve saat çentikleri, saat rakamları, 12:00 ve 20:00 işaretleri. */
function drawClock(): void {
  const ns = "http://www.w3.org/2000/svg";
  const mk = (tag: string, attrs: Record<string, string | number>, parent: Element) => {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    parent.appendChild(e);
    return e;
  };
  const ticks = $(".clock__ticks");
  const nums = $(".clock__nums");
  const marks = $(".clock__marks");
  if (!ticks || !nums || !marks) return;
  for (let q = 0; q < 96; q++) {
    const h = q / 4;
    const major = q % 4 === 0;
    const [x1, y1] = polar(h, major ? 184 : 191);
    const [x2, y2] = polar(h, 197);
    mk("line", { x1, y1, x2, y2, class: major ? "tick tick--h" : "tick" }, ticks);
  }
  for (let h = 0; h < 24; h += 2) {
    const [x, y] = polar(h, 170);
    const t = mk("text", { x, y: y + 4, "text-anchor": "middle", class: h % 6 === 0 ? "num num--main" : "num" }, nums);
    t.textContent = String(h).padStart(2, "0");
  }
  for (const [h, label] of [
    [12, "orucu aç"],
    [20, "son öğün"],
  ] as const) {
    const [x, y] = polar(h, 150);
    mk("circle", { cx: x, cy: y, r: 9, class: "mark" }, marks);
    const [lx, ly] = polar(h, 108);
    const t = mk("text", { x: lx, y: ly + 4, "text-anchor": "middle", class: "mark-lab" }, marks);
    t.textContent = label;
  }
  $(".clock__hand")?.setAttribute("transform", `rotate(${(20 / 24) * 360} ${C} ${C})`);
}

function clockReadout(h: number): void {
  const t = ((h % 24) + 24) % 24;
  const hh = Math.floor(t);
  const mm = Math.floor((t - hh) * 60 / 15) * 15;
  const big = $(".clock__big");
  const phase = $(".clock__phase");
  const small = $(".clock__small");
  if (!big || !phase || !small) return;
  big.textContent = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  const eating = t >= 12 && t < 20;
  if (eating) {
    const left = 20 - t;
    phase.textContent = "Yeme penceresi";
    small.textContent = `kapanmasına ${Math.floor(left)} sa ${Math.round(((left % 1) * 60) / 15) * 15} dk`;
  } else {
    const since = (t - 20 + 24) % 24;
    phase.textContent = "Oruç";
    small.textContent = `${Math.floor(since)} sa ${Math.round(((since % 1) * 60) / 15) * 15} dk · hedef 16 sa`;
  }
}

function heroScene(): void {
  const hero = $("#giris");
  if (!hero) return;
  const split = SplitText.create(".hero__title", { type: "lines", mask: "lines" });
  gsap.from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.1, ease: "expo.out", delay: 0.15 });
  gsap.from([".hero .kicker", ".hero__lede", ".hero__cue"], { opacity: 0, y: 14, duration: 1, stagger: 0.08, delay: 0.55, ease: "power2.out" });

  // Kaydırınca fotoğraf çerçeveye küçülür, başlık yukarı çekilir.
  gsap
    .timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "+=160%", pin: true, scrub: 0.5 } })
    .fromTo(".hero__media", { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: "inset(7% 5% 7% 5% round 28px)", ease: "none" }, 0)
    .fromTo(".hero__media img", { scale: 1.18 }, { scale: 1, ease: "none" }, 0)
    .to(".hero__copy", { yPercent: -22, opacity: 0, ease: "none", duration: 0.6 }, 0.1)
    .to(".hero__cue", { opacity: 0, ease: "none", duration: 0.2 }, 0)
    // Siyah-beyaz fotoğraf, birebir aynı kadrajdaki blueprint çizimine dönüşür.
    .fromTo(".hero .bp", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 0.7 }, 0.35)
    .fromTo(".hero .scan", { top: "0%", opacity: 1 }, { top: "100%", ease: "none", duration: 0.7 }, 0.35)
    .to(".hero .scan", { opacity: 0, duration: 0.05 }, 1.05);
}

function plateScene(): void {
  const section = $("#tabak");
  if (!section) return;
  const frames = $$<HTMLElement>(".pframe", section);
  const steps = $$<HTMLElement>(".pstep", section);
  const now = $(".plate__now", section);
  // Her kart: döner (1) + bekler (0.25) + desteden atılır (0.85). Son kart atılmaz.
  const SLOT = 2.1;
  const total = SLOT * (frames.length - 1) + 1.25;
  const starts = frames.map((_, i) => (i * SLOT) / total);

  const setStep = (p: number) => {
    let active = 0;
    starts.forEach((s0, i) => {
      if (p >= s0 - 0.001) active = i;
    });
    steps.forEach((s, i) => {
      s.classList.toggle("is-on", i <= active);
      s.classList.toggle("is-current", i === active);
    });
    if (now) now.textContent = String(active + 1);
  };
  setStep(0);

  // Deste: üstteki kart önde, alttakiler hafif geride ve aşağıda.
  frames.forEach((f, i) => {
    gsap.set(f, { zIndex: frames.length - i, y: i * 14, scale: 1 - i * 0.035, rotateZ: i % 2 ? 1.2 : -1.2 });
  });
  gsap.set(frames[0]!, { rotateZ: 0 });

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=420%",
      pin: $(".plate__pin", section),
      scrub: 0.7,
      onUpdate: (st) => setStep(st.progress),
    },
  });

  frames.forEach((f, i) => {
    const card = f.querySelector(".pcard")!;
    const at = i * SLOT;
    // 1) Kendi ekseni etrafında döner: önde siyah-beyaz fotoğraf, arkada blueprint.
    tl.to(card, { rotateY: 180, duration: 1, ease: "power3.inOut" }, at)
      .to(f, { scale: 1.04, z: 60, duration: 0.5, ease: "power2.out" }, at)
      .to(f, { scale: 1, z: 0, duration: 0.5, ease: "power2.in" }, at + 0.5);
    if (i < frames.length - 1) {
      // 2) Desteden atılır, alttaki kart öne gelir.
      tl.to(f, { xPercent: -120, yPercent: -12, rotateZ: -14, rotateY: -18, opacity: 0, duration: 0.85, ease: "power2.in" }, at + 1.25);
      const next = frames[i + 1]!;
      tl.to(next, { y: 0, scale: 1, rotateZ: 0, duration: 0.85, ease: "power2.out" }, at + 1.3);
      frames.slice(i + 2).forEach((g, k) => {
        tl.to(g, { y: (k + 1) * 14, scale: 1 - (k + 1) * 0.035, duration: 0.85 }, at + 1.3);
      });
    }
  });
}

function clockScene(): void {
  const section = $("#oruc");
  if (!section) return;
  const hand = { h: 20 };
  gsap
    .timeline({ scrollTrigger: { trigger: section, start: "top top", end: "+=220%", pin: $(".diagram__pin", section), scrub: 0.6 } })
    .fromTo(".clock__fast", { strokeDasharray: "0 24" }, { strokeDasharray: "16 8", ease: "none", duration: 1 }, 0)
    .fromTo(".clock__eat", { strokeDasharray: "0 24" }, { strokeDasharray: "8 16", ease: "none", duration: 0.5 }, 1)
    .from(".clock__marks", { opacity: 0, duration: 0.3 }, 1.4)
    .to(hand, {
      h: 44,
      ease: "none",
      duration: 3,
      onUpdate: () => {
        $(".clock__hand")?.setAttribute("transform", `rotate(${(hand.h / 24) * 360} ${C} ${C})`);
        clockReadout(hand.h);
      },
    }, 1.5)
    .from($$(".note", section), { y: 20, opacity: 0, stagger: 0.6, duration: 0.6 }, 0.3);
}

let chart: Chart | null = null;

function curveScene(): void {
  const section = $("#kan-sekeri");
  if (!section || !chart) return;
  const c = chart;
  const state = { p: 0 };
  c.set(0);
  gsap.to(state, {
    p: 1,
    ease: "none",
    onUpdate: () => c.set(state.p),
    scrollTrigger: { trigger: section, start: "top top", end: "+=260%", pin: $(".diagram__pin", section), scrub: 0.6 },
  });
}

function interlude(): void {
  const sec = $(".interlude");
  if (!sec) return;
  gsap.fromTo(".interlude img", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(sec, { clipPath: "inset(0% 18% 0% 18% round 26px)" }, { clipPath: "inset(0% 4% 0% 4% round 26px)", ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "top 20%", scrub: true } });
  const split = SplitText.create(".interlude__line", { type: "words" });
  gsap.from(split.words, { opacity: 0.12, stagger: 0.1, ease: "none", scrollTrigger: { trigger: sec, start: "top 60%", end: "center center", scrub: true } });
}

function stripScene(): void {
  const section = $("#bilgi");
  const track = $(".strip__track", section ?? document);
  if (!section || !track) return;
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: { trigger: section, start: "top top", end: () => "+=" + distance(), pin: true, scrub: 0.6, invalidateOnRefresh: true },
  });
}

function reveals(): void {
  $$(".title").forEach((t) => {
    if (t.closest(".plate, .diagram")) return; // sabitlenen sahneler kendi akışında
    const split = SplitText.create(t, { type: "lines", mask: "lines" });
    gsap.from(split.lines, { yPercent: 105, duration: 1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 85%", once: true } });
  });
  const ct = SplitText.create(".contact__title", { type: "lines", mask: "lines" });
  gsap.from(ct.lines, { yPercent: 105, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".contact", start: "top 70%", once: true } });

  ScrollTrigger.batch(".program", {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.from(els, { y: 30, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" }),
  });
  gsap.fromTo(".about__media img", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true } });
}

function start(): void {
  drawClock();
  headerState();
  const svg = $<SVGSVGElement>(".chart");
  if (svg) {
    chart = buildChart(svg);
    chart.set(1);
  }
  const on = motionAllowed();
  setupToggle(on);
  if (!on) return;

  root.classList.add("motion");
  gsap.registerPlugin(ScrollTrigger, SplitText);

  // Yumuşak kaydırma yalnızca fare/trackpad cihazlarda; dokunmatikte tarayıcının kendi kaydırması kalır.
  if (window.matchMedia("(pointer: fine)").matches) {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (!id || id === "#") return;
        e.preventDefault();
        lenis.scrollTo(id);
      }),
    );
  }

  const run = () => {
    heroScene();
    plateScene();
    clockScene();
    curveScene();
    interlude();
    stripScene();
    reveals();
    ScrollTrigger.refresh();
  };
  // Yazı tipleri yüklenmeden satır bölmek kaymaya yol açar.
  document.fonts.ready.then(run);
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

start();
