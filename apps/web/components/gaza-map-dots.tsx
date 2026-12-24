"use client";
// نقاط خريطة غزة على canvas — نفس حركة الـ CSS القديمة (dotlit) بالضبط تقريبًا:
// رمادي صغير ← يتوهّج ذهبيًا ويكبر ← يستقر بلونه وشفافيته النهائية.
// السبب: ~700 دائرة SVG تتحرك معًا كانت تأخذ أكثر من ثانية ونصف من وقت المعالج على الجوال.
import { useEffect, useRef } from "react";
import { COLORS, DOTS, dotDelay } from "./gaza-map-data";

const VB = { x: 10, y: 10, w: 550, h: 660 };
const DUR = 1.7; // مدة توهّج النقطة (ثوانٍ)
const delays = DOTS.map(([x, y]) => dotDelay(x, y));
const END = Math.max(...delays) + DUR;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const GRAY = hex("#e6dcef");
const GOLD = hex("#ffd27a");
const AMBER = hex("#f9b562");
const FINAL = COLORS.map(hex);

// cubic-bezier(0.16, 1, 0.3, 1) تقريبًا (easeOutExpo) — نفس منحنى الـ CSS لكل مقطع
const ease = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** حالة النقطة عند التقدّم p (0..1): [لون, شفافية, تكبير] */
function frame(p: number, ci: number, o: number): [number[], number, number] {
  if (p <= 0) return [GRAY, 1, 0.7];
  if (p < 0.28) {
    const t = ease(p / 0.28);
    return [mix(GRAY, GOLD, t), 1, 0.7 + (2.1 - 0.7) * t];
  }
  if (p < 0.55) {
    const t = ease((p - 0.28) / 0.27);
    return [mix(GOLD, AMBER, t), 1, 2.1 + (1.3 - 2.1) * t];
  }
  if (p < 1) {
    const t = ease((p - 0.55) / 0.45);
    return [mix(AMBER, FINAL[ci], t), 1 + (o - 1) * t, 1.3 - 0.3 * t];
  }
  return [FINAL[ci], o, 1];
}

export function MapDots() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // نفس ساعة أنيميشن الـ CSS تقريبًا: تبدأ مع أول رسم للصفحة
    const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now();
    const elapsed = () => (reduce ? END : (performance.now() - fcp) / 1000);

    let raf = 0;
    let scale = 1;
    let ox = 0;
    let oy = 0;

    const fit = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      // preserveAspectRatio="xMidYMid meet" مثل الـ SVG
      scale = Math.min(width / VB.w, height / VB.h);
      ox = (width - VB.w * scale) / 2;
      oy = (height - VB.h * scale) / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const t = elapsed();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < DOTS.length; i++) {
        const [x, y, r, o, ci] = DOTS[i];
        const [c, a, s] = frame((t - delays[i]) / DUR, ci, o);
        ctx.globalAlpha = a;
        ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        ctx.beginPath();
        ctx.arc(ox + (x - VB.x) * scale, oy + (y - VB.y) * scale, r * s * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (t < END) raf = requestAnimationFrame(draw);
    };

    const onResize = () => {
      fit();
      cancelAnimationFrame(raf);
      draw();
    };
    fit();
    draw();
    const ro = new ResizeObserver(onResize);
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}
