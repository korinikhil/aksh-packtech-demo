"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Shot from "./Shot";

// Packs hang in space around the headline at different depths:
// near ones are large and sharp and move fast with the scroll, far ones are small, soft and slow.
const items: { art: string; x: string; y: string; size: number; depth: number; mobile?: boolean }[] = [
  { art: "p-pillow", x: "6%", y: "8%", size: 150, depth: 1, mobile: true },
  { art: "p-jar", x: "80%", y: "4%", size: 130, depth: 0.8, mobile: true },
  { art: "p-carton", x: "22%", y: "66%", size: 170, depth: 1.2 },
  { art: "p-can", x: "88%", y: "56%", size: 110, depth: 0.6, mobile: true },
  { art: "p-standup", x: "68%", y: "74%", size: 160, depth: 1.1, mobile: true },
  { art: "p-sachet", x: "-2%", y: "48%", size: 120, depth: 0.5 },
  { art: "p-bag", x: "36%", y: "-4%", size: 90, depth: 0.35 },
  { art: "p-pillow", x: "58%", y: "0%", size: 70, depth: 0.25 },
  { art: "p-can", x: "46%", y: "84%", size: 80, depth: 0.3 },
  { art: "p-jar", x: "12%", y: "88%", size: 72, depth: 0.28, mobile: true },
];

export default function Floating() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".float-item").forEach((el) => {
          const d = Number(el.dataset.depth);
          gsap.fromTo(el, { y: 160 * d }, { y: -160 * d, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.6 } });
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0" aria-hidden="true">
      {items.map((it, i) => (
        <div key={i} data-depth={it.depth} className={`float-item absolute ${it.mobile ? "" : "hidden md:block"}`} style={{ left: it.x, top: it.y, width: `clamp(${it.size * 0.55}px, ${it.size / 14.4}vw, ${it.size * 1.15}px)`, zIndex: Math.round(it.depth * 10) }}>
          <div
            className="bob relative aspect-square"
            style={{ "--bob": `${6 + (i % 4)}s`, "--bd": `${-i * 0.9}s`, "--br": `${i % 2 ? 4 : -4}deg`, filter: it.depth < 0.45 ? "blur(3px)" : it.depth < 0.7 ? "blur(1px)" : "none", opacity: 0.35 + Math.min(0.65, it.depth * 0.65) } as React.CSSProperties}
          >
            <Shot art={it.art} sizes="180px" className="absolute inset-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
