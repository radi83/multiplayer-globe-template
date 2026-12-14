import "./style.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const root = document.documentElement;
const KEY = "diet-motion";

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
  const btn = document.querySelector<HTMLButtonElement>(".motion-toggle");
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

/** Saat kadranına 24 çentik çizer (hareketten bağımsız). */
function drawTicks(): void {
  const g = document.querySelector(".clock__ticks");
  if (!g) return;
  const ns = "http://www.w3.org/2000/svg";
  for (let h = 0; h < 24; h++) {
    const a = (h / 24) * Math.PI * 2;
    const r1 = h % 6 === 0 ? 150 : 156;
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", String(200 + Math.sin(a) * r1));
    line.setAttribute("y1", String(200 - Math.cos(a) * r1));
    line.setAttribute("x2", String(200 + Math.sin(a) * 164));
    line.setAttribute("y2", String(200 - Math.cos(a) * 164));
    g.appendChild(line);
  }
}

function plateScene(): void {
  const section = document.querySelector<HTMLElement>("#tabak");
  if (!section) return;
  const pin = section.querySelector<HTMLElement>(".scene__pin")!;
  const steps = gsap.utils.toArray<HTMLElement>(".step", section);
  const group = (i: number) => section.querySelector<SVGGElement>(`.food[data-group="${i}"]`)!;
  const from = [
    { x: -220, y: -40, rotate: -25 },
    { x: 220, y: -160, rotate: 30 },
    { x: 160, y: 220, rotate: -20 },
  ];

  const setStep = (p: number) => {
    const active = Math.min(3, Math.floor(p * 4.2));
    steps.forEach((s, i) => s.classList.toggle("is-on", i <= active));
  };
  setStep(0);

  const tl = gsap.timeline({
    defaults: { ease: "power2.out" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=220%",
      pin,
      scrub: 0.6,
      onUpdate: (st) => setStep(st.progress),
    },
  });

  tl.to(group(0), { y: -260, x: 60, rotate: 18, opacity: 0, duration: 1, transformOrigin: "50% 50%" });
  [1, 2, 3].forEach((i, k) => {
    tl.from(
      group(i),
      { ...from[k], scale: 0.4, opacity: 0, duration: 1, transformOrigin: "50% 50%" },
      k === 0 ? "-=0.5" : ">-0.1",
    );
  });
  tl.to(".plate", { rotate: 8, duration: 3.2, ease: "none", transformOrigin: "50% 50%" }, 0);
}

function clockScene(): void {
  const section = document.querySelector<HTMLElement>("#oruc");
  if (!section) return;
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=180%",
      pin: section.querySelector(".scene__pin"),
      scrub: 0.6,
    },
  });
  tl.fromTo(".clock__fast", { strokeDasharray: "0 24" }, { strokeDasharray: "16 24", ease: "none", duration: 2 }, 0)
    .fromTo(".clock__eat", { strokeDasharray: "0 24" }, { strokeDasharray: "8 24", ease: "none", duration: 1 }, 2)
    .fromTo(".clock__hand", { rotate: 0 }, { rotate: 360, svgOrigin: "200 200", ease: "none", duration: 3 }, 0)
    .from(gsap.utils.toArray(".bullet", section), { y: 24, opacity: 0, stagger: 0.6, duration: 0.6 }, 0.3);
}

function curveScene(): void {
  const section = document.querySelector<HTMLElement>("#kan-sekeri");
  if (!section) return;
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=160%",
      pin: section.querySelector(".scene__pin"),
      scrub: 0.6,
    },
  });
  tl.fromTo(".curve__high", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 2 })
    .from(".curve__dip", { opacity: 0, scale: 0.6, transformOrigin: "170px 232px", duration: 0.4 }, 1.2)
    .fromTo(".curve__low", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 2 }, 2);
}

function stripScene(): void {
  const section = document.querySelector<HTMLElement>("#bilgi");
  const track = section?.querySelector<HTMLElement>(".strip__track");
  if (!section || !track) return;
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => "+=" + distance(),
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });
}

function reveals(): void {
  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.from(els, { y: 36, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power2.out" }),
  });
}

function start(): void {
  drawTicks();
  const on = motionAllowed();
  setupToggle(on);
  if (!on) return;

  root.classList.add("motion");
  gsap.registerPlugin(ScrollTrigger);

  // Yumuşak kaydırma yalnızca fare/trackpad cihazlarda; dokunmatikte tarayıcının kendi kaydırması kalır.
  if (window.matchMedia("(pointer: fine)").matches) {
    const lenis = new Lenis({ lerp: 0.1 });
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

  plateScene();
  clockScene();
  curveScene();
  stripScene();
  reveals();
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

start();
