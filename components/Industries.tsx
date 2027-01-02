"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { industries, machines } from "@/lib/site";
import type { PackSpec } from "@/lib/packOrbit";
import Shot from "./Shot";
import { startScene } from "@/lib/sceneQueue";

type Api = { go(i: number): void; dispose(): void };
const AUTO_MS = 5200;

// The pack each industry uses, and what pours into it. Same order as `industries` in lib/site.ts.
const packs: PackSpec[] = [
  { kind: "p-pillow", flow: "snack" }, // namkeen: sev, chips and peanuts
  { kind: "p-sachet", flow: "spice" }, // masala: fine red and yellow powder
  { kind: "p-standup", flow: "bean" }, // coffee beans and tea leaves
  { kind: "p-bottle", flow: "oil" }, // one stream of oil
  { kind: "p-bag", flow: "soap" }, // detergent powder going in, bubbles coming out
  { kind: "p-jar", flow: "nut" }, // almonds, cashews and raisins
];

// Industries as a live 3D scene: six packs circle a ring of light.
// Choose an industry (or tap a pack) and its pack flies to the middle while its product streams into it.
export default function Industries() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    let alive = true;
    const build = async () => {
      try {
        const { createPackOrbit } = await import("@/lib/packOrbit");
        if (!alive || !canvas.current) return;
        api.current = createPackOrbit(canvas.current, packs, { index: setIndex, touched: () => setAuto(false) });
        setReady(true);
      } catch {
        setFailed(true);
      }
    };
    // built when the visitor gets near it, or quietly while the page is idle: see lib/sceneQueue.ts
    const cancel = section.current ? startScene(section.current, build) : () => {};
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.25 });
    if (section.current) io.observe(section.current);
    return () => {
      alive = false;
      cancel();
      io.disconnect();
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  useEffect(() => {
    if (!auto || !inView || !ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => api.current?.go(index + 1), AUTO_MS);
    return () => clearTimeout(t);
  }, [auto, inView, ready, index]);

  // phone: keep the chosen chip in the middle of its row (moves the row only, never the page)
  useEffect(() => {
    const row = chips.current;
    const chip = row?.children[index] as HTMLElement | undefined;
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [index]);

  const pick = (i: number) => {
    setAuto(false);
    if (api.current) api.current.go(i);
    else setIndex(i);
  };

  const ind = industries[index];
  const machine = machines.find((x) => x.slug === ind.machine)!;

  return (
    <section ref={section} id="industries" className="relative overflow-x-clip pt-16 pb-24 md:pt-24 md:pb-36">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-4 lg:grid-cols-[0.92fr_1.2fr] lg:items-center">
        <div className="lg:py-10">
          <h2 className="display lit text-[clamp(2.3rem,4.7vw,4.6rem)]">
            Whatever you pack, <span className="block opacity-50">it runs on our line.</span>
          </h2>
          <p className="mt-5 max-w-md text-soft" data-reveal="up">
            Pouches, bottles, jars, tins and cartons. Powder, granules, liquid and paste. Pick your product and watch it go into its pack.
          </p>
        </div>

        {/* the scene */}
        <div className="relative h-[21rem] select-none sm:h-[30rem] lg:row-span-2 lg:h-[44rem]">
          <div className="absolute top-1/2 left-1/2 h-[80%] w-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(126,166,255,0.2),transparent)]" aria-hidden="true" />
          <div className="absolute top-[62%] left-1/2 h-[42%] w-[62%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,90,31,0.22),transparent)]" aria-hidden="true" />
          {!ready && (
            <div className="absolute inset-[18%]">
              <Shot art={machine.art} alt={failed ? machine.name : ""} sizes="(min-width: 1024px) 40vw, 80vw" className="absolute inset-0" />
            </div>
          )}
          <canvas ref={canvas} role="img" aria-label={`Six kinds of pack circling in 3D. ${ind.name} is in the middle with product pouring into it. Drag to spin, or tap a pack to choose it.`} className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`} />
          <p className="small glass pointer-events-none absolute top-2 right-0 hidden rounded-full px-3.5 py-1.5 text-white/75 md:block">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" aria-hidden="true" />
            Live 3D. Tap a pack or drag to spin
          </p>
          {/* what is in the middle right now */}
          <p key={index} className="show-swap pointer-events-none absolute inset-x-0 bottom-1 flex justify-center md:bottom-5">
            <span className="show-plate glass small num rounded-full px-4 py-2 text-white/90">{ind.pack}</span>
          </p>
        </div>

        {/* phone and tablet: chips right under the scene, and one card for the chosen industry.
            Everything fits on one screen, so the pack and the product are in view when a chip is tapped. */}
        <div className="min-w-0 lg:hidden">
          <div ref={chips} className="no-scrollbar -mx-[5vw] flex gap-2 overflow-x-auto px-[5vw] pt-1 pb-3">
            {industries.map((x, i) => (
              <button key={x.name} type="button" onClick={() => pick(i)} aria-pressed={i === index} className={`ind-chip small relative flex shrink-0 items-center gap-2 overflow-hidden rounded-full py-2 pr-4 pl-2 font-medium ${i === index ? "is-on" : ""}`}>
                <span className={`num grid h-6 w-6 place-items-center rounded-full text-[0.75rem] text-white ${i === index ? "bg-accent" : "bg-white/15"}`}>{i + 1}</span>
                {x.name}
                {i === index && auto && inView && ready && <span key={index} className="show-fill run" style={{ animationDuration: `${AUTO_MS}ms` }} aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="ind-row is-on mt-1 rounded-[1.35rem] p-5">
            <div key={index} className="show-swap">
              <h3 className="display text-[1.35rem]">{ind.name}</h3>
              <p className="small mt-1.5 text-soft">
                {ind.pack}
                <span className="mt-0.5 block text-white/90">Runs on the {machine.name.toLowerCase()}</span>
              </p>
              <Link href={`/machines/${machine.slug}`} className="btn btn-white mt-4 !min-h-10 !px-4">
                See the machine
                <span className="btn-ico" aria-hidden="true">
                  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* desktop: the six industries as raised keys beside the scene; the chosen one opens */}
        <ul className="grid gap-3.5 self-start max-lg:hidden" data-stagger="left">
          {industries.map((x, i) => {
            const on = i === index;
            const m = machines.find((k) => k.slug === x.machine)!;
            return (
              <li key={x.name}>
                <div className={`ind-row rounded-[1.35rem] ${on ? "is-on" : ""}`}>
                  <button type="button" onClick={() => pick(i)} aria-expanded={on} className="flex w-full items-center gap-4 px-4 py-3.5 text-left md:px-5">
                    <span className={`small num grid h-8 w-8 shrink-0 place-items-center rounded-full font-medium text-white transition-colors duration-300 ${on ? "bg-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_3px_0_#b23a0e]" : "bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_3px_0_rgba(0,0,0,0.35)]"}`}>{i + 1}</span>
                    <span className="display block flex-1 text-[1.2rem] md:text-[1.4rem]">{x.name}</span>
                    <svg viewBox="0 0 16 16" className={`h-4 w-4 shrink-0 text-white/50 transition-transform duration-500 ${on ? "rotate-90 text-accent" : ""}`} aria-hidden="true">
                      <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <div className="grid transition-[grid-template-rows,opacity] duration-500 ease-out" style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}>
                    <div className="overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pt-1 pb-4 pl-16 md:px-5 md:pl-[4.25rem]">
                        <p className="small text-soft">
                          {x.pack}
                          <span className="mt-0.5 block text-white/90">Runs on the {m.name.toLowerCase()}</span>
                        </p>
                        <Link href={`/machines/${m.slug}`} tabIndex={on ? 0 : -1} className="btn btn-white !min-h-10 !px-4">
                          See the machine
                          <span className="btn-ico" aria-hidden="true">
                            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
                            </svg>
                          </span>
                        </Link>
                      </div>
                      {auto && inView && ready && on && <span key={i} className="tour-fill !mx-5 !mt-0 !mb-3" style={{ animationDuration: `${AUTO_MS}ms` }} aria-hidden="true" />}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}