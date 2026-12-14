import "./style.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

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

function drawTicks(): void {
  const g = $(".clock__ticks");
  if (!g) return;
  const ns = "http://www.w3.org/2000/svg";
  for (let h = 0; h < 24; h++) {
    const a = (h / 24) * Math.PI * 2;
    const r1 = h % 6 === 0 ? 166 : 172;
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", String(200 + Math.sin(a) * r1));
    line.setAttribute("y1", String(200 - Math.cos(a) * r1));
    line.setAttribute("x2", String(200 + Math.sin(a) * 180));
    line.setAttribute("y2", String(200 - Math.cos(a) * 180));
    g.appendChild(line);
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
    .timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "+=90%", pin: true, scrub: 0.5 } })
    .fromTo(".hero__media", { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(7% 5% 7% 5%)", ease: "none" }, 0)
    .fromTo(".hero__media img", { scale: 1.18 }, { scale: 1, ease: "none" }, 0)
    .to(".hero__copy", { yPercent: -22, opacity: 0, ease: "none" }, 0.15)
    .to(".hero__cue", { opacity: 0, ease: "none", duration: 0.2 }, 0);
}

function plateScene(): void {
  const section = $("#tabak");
  if (!section) return;
  const frames = $$<HTMLElement>(".pframe", section);
  const steps = $$<HTMLElement>(".pstep", section);
  const now = $(".plate__now", section);

  const setStep = (p: number) => {
    const active = Math.min(3, Math.floor(p * 4.05));
    steps.forEach((s, i) => {
      s.classList.toggle("is-on", i <= active);
      s.classList.toggle("is-current", i === active);
    });
    if (now) now.textContent = String(active + 1);
  };
  setStep(0);

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: "+=320%",
      pin: $(".plate__pin", section),
      scrub: 0.6,
      onUpdate: (st) => setStep(st.progress),
    },
  });
  // 1) Ekmek: "azalır" — renk ve ışık çekilir.
  tl.to(frames[0]!.querySelector("img"), { filter: "grayscale(1) brightness(0.45)", scale: 1.06, duration: 1, ease: "none" });
  // 2–4) Sonraki fotoğraflar alttan açılır, içeriden hafif yakınlaşma ile oturur.
  frames.slice(1).forEach((f) => {
    tl.fromTo(f, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power2.inOut" })
      .fromTo(f.querySelector("img"), { scale: 1.3 }, { scale: 1, duration: 1.4, ease: "power2.out" }, "<");
  });
}

function clockScene(): void {
  const section = $("#oruc");
  if (!section) return;
  gsap
    .timeline({ scrollTrigger: { trigger: section, start: "top top", end: "+=180%", pin: $(".diagram__pin", section), scrub: 0.6 } })
    .fromTo(".clock__fast", { strokeDasharray: "0 24" }, { strokeDasharray: "16 24", ease: "none", duration: 2 }, 0)
    .fromTo(".clock__eat", { strokeDasharray: "0 24" }, { strokeDasharray: "8 24", ease: "none", duration: 1 }, 2)
    .fromTo(".clock__hand", { rotate: 0 }, { rotate: 360, svgOrigin: "200 200", ease: "none", duration: 3 }, 0)
    .from($$(".note", section), { y: 20, opacity: 0, stagger: 0.6, duration: 0.6 }, 0.3);
}

function curveScene(): void {
  const section = $("#kan-sekeri");
  if (!section) return;
  gsap
    .timeline({ scrollTrigger: { trigger: section, start: "top top", end: "+=160%", pin: $(".diagram__pin", section), scrub: 0.6 } })
    .fromTo(".curve__high", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 2 })
    .from(".curve__label--high", { opacity: 0, duration: 0.4, stagger: 0.3 }, 0.8)
    .fromTo(".curve__low", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 2 }, 2)
    .from(".curve__label--low", { opacity: 0, duration: 0.4 }, 3.4);
}

function interlude(): void {
  const sec = $(".interlude");
  if (!sec) return;
  gsap.fromTo(".interlude img", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(sec, { clipPath: "inset(0% 18% 0% 18%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "top 20%", scrub: true } });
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
  drawTicks();
  headerState();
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
