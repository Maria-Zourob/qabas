"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// العناصر التي تظهر تدريجيًا داخل كل قسم (ما عدا الواجهة الأولى في كل صفحة)
const BLOCKS = "h2, h3, p, li, blockquote, figure, img, [data-picture-slot], a.btn, form, .reveal";
const FOOTER_BLOCKS = "h2, img, a, .ft-col > span, .ft-bottom > span";
// عناصر لها أنيميشن خاص بها فلا نلمسها
const SKIP = ".jflame, .vflame, .rise, svg *";

/**
 * - يُظهر عناصر الأقسام واحدًا وراء الآخر عند الوصول إليها بالتمرير.
 * - يضيف is-inview لأي عنصر عليه data-inview (مثل قسم «كيف تنتقل الشعلة»).
 * - يحترم «تقليل الحركة»: لا إخفاء ولا حركة.
 */
/**
 * خط يمتدّ مع التمرير: أي عنصر عليه data-progress="v" (عمودي) أو "h" (أفقي من اليمين)
 * يأخذ المتغير --p من 0 إلى 1 حسب مكانه في الشاشة، وكل عنصر داخله عليه data-step
 * يأخذ class="lit" لحظة وصول الخط إلى نقطته (data-dot).
 */
function setupProgress() {
  const tracks = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
  if (!tracks.length) return () => {};
  let raf = 0;
  const update = () => {
    raf = 0;
    const vh = window.innerHeight;
    tracks.forEach((t) => {
      const r = t.getBoundingClientRect();
      const vertical = t.dataset.progress === "v";
      // العمودي: الخط يلحق منتصف الشاشة تقريبًا. الأفقي: يمتلئ بينما يعبر القسم الشاشة
      const p = vertical ? (vh * 0.62 - r.top) / r.height : (vh * 0.82 - r.top) / (vh * 0.55);
      const clamped = Math.max(0, Math.min(1, p));
      t.style.setProperty("--p", clamped.toFixed(4));
      t.querySelectorAll<HTMLElement>("[data-step]").forEach((step) => {
        const dot = step.querySelector<HTMLElement>("[data-dot]") ?? step;
        const d = dot.getBoundingClientRect();
        const at = vertical ? (d.top + d.height / 2 - r.top) / r.height : (r.right - (d.left + d.width / 2)) / r.width;
        step.classList.toggle("lit", clamped >= at - 0.01);
      });
    });
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (raf) cancelAnimationFrame(raf);
  };
}

export function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stopProgress = setupProgress();

    const inview = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-inview");
            inview.unobserve(e.target);
          }
        }),
      { threshold: 0.35 },
    );
    document.querySelectorAll("[data-inview]").forEach((el) => inview.observe(el));
    if (reduce)
      return () => {
        inview.disconnect();
        stopProgress();
      };

    const done = (el: HTMLElement) => {
      el.classList.remove("rv", "rv-in");
      el.style.transitionDelay = "";
    };

    const io = new IntersectionObserver(
      (entries) => {
        let i = 0;
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e) => {
            const el = e.target as HTMLElement;
            el.style.transitionDelay = `${180 + Math.min(i, 8) * 110}ms`;
            el.classList.add("rv-in");
            const onEnd = (ev: TransitionEvent) => {
              if (ev.target === el && ev.propertyName === "transform") {
                el.removeEventListener("transitionend", onEnd);
                done(el);
              }
            };
            el.addEventListener("transitionend", onEnd);
            setTimeout(() => done(el), 2600); // احتياط
            io.unobserve(el);
            i++;
          });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    const sections = [
      ...Array.from(document.querySelectorAll<HTMLElement>(".page section")).slice(1),
      ...Array.from(document.querySelectorAll<HTMLElement>(".page footer")),
    ];

    // 1) القسم نفسه يظهر بهدوء (تلاشي + صعود خفيف)
    const secIO = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const sec = e.target as HTMLElement;
          sec.classList.add("rv-in");
          setTimeout(() => sec.classList.remove("rv-sec", "rv-in"), 1600);
          // الفوتر في آخر الصفحة: عناصره تظهر بالتتابع مباشرة (لا ننتظر وصول كل عنصر للشاشة،
          // لأن آخر سطر قد لا يصل أبدًا للمنطقة المرئية المطلوبة)
          if (sec.tagName === "FOOTER") {
            sec.querySelectorAll<HTMLElement>(".rv").forEach((el, i) => {
              io.unobserve(el);
              el.style.transitionDelay = `${150 + Math.min(i, 12) * 70}ms`;
              el.classList.add("rv-in");
              setTimeout(() => done(el), 2400);
            });
          }
          secIO.unobserve(sec);
        }),
      { threshold: 0.06 },
    );

    // 2) العناصر داخل القسم تظهر بعده، واحدًا وراء الآخر
    sections.forEach((sec) => {
      sec.classList.add("rv-sec");
      secIO.observe(sec);
      const all = Array.from(
        sec.querySelectorAll<HTMLElement>(sec.tagName === "FOOTER" ? FOOTER_BLOCKS : BLOCKS),
      ).filter((el) => !el.matches(SKIP) && !el.closest(".no-reveal, [aria-hidden='true']"));
      const picked = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
      picked.forEach((el) => {
        el.classList.add("rv");
        io.observe(el);
      });
    });

    return () => {
      inview.disconnect();
      io.disconnect();
      secIO.disconnect();
      stopProgress();
    };
  }, [pathname]);

  return null;
}
