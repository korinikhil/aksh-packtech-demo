"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { machines, render } from "@/lib/site";
import type { ModelKind } from "@/lib/models";
import { startScene } from "@/lib/sceneQueue";

type Api = { go(i: number): void; turn(d: number): void; dispose(): void };
const AUTO_MS = 5600;

// The range as a showroom turntable, drawn live in 3D.
// All six machines stand on plinths round one ring. Drag it, use the arrows or tap a model number
// and the ring turns to bring that machine to the front, where it lights up and runs.
// Nothing is pinned: the page keeps scrolling the whole time.
export default function Range() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<Api | null>(null);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const m = machines[index];

  useEffect(() => {
    let alive = true;
    const build = async () => {
      try {
        const { createShowroom } = await import("@/lib/showroom");
        if (!alive || !canvas.current) return;
        api.current = createShowroom(canvas.current, machines.map((x) => x.art as ModelKind), { index: setIndex, touched: () => setAuto(false) });
        setReady(true);
      } catch {
        setFailed(true);
      }
    };
    // built when the visitor gets near it, or quietly while the page is idle: see lib/sceneQueue.ts
    const cancel = section.current ? startScene(section.current, build) : () => {};
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.35 });
    if (section.current) io.observe(section.current);
    return () => {
      alive = false;
      cancel();
      io.disconnect();
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  // until someone takes hold of it, the ring moves on by itself
  useEffect(() => {
    if (!auto || !inView || !ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => api.current?.turn(1), AUTO_MS);
    return () => clearTimeout(t);
  }, [auto, inView, ready, index]);

  const pick = (i: number) => {
    setAuto(false);
    if (api.current) api.current.go(i);
    else setIndex(i);
  };
  const turn = (d: number) => {
    setAuto(false);
    if (api.current) api.current.turn(d);
    else setIndex((index + d + machines.length) % machines.length);
  };

  const facts = [
    ["Speed", m.speed.replace("Up to ", "")],
    ["Pack size", m.range],
    ["Power", m.power],
    ["Floor space", m.footprint],
  ];

  return (
    <section ref={section} id="machines" className="relative overflow-x-clip pt-24 pb-20 md:pt-36 md:pb-28">
      <div className="wrap flex items-end justify-between gap-8">
        <h2 className="display lit t-xl">
          Six machines. <span className="opacity-50 sm:block">Buy one, or the whole line.</span>
        </h2>
        <div className="hidden shrink-0 gap-3 md:flex">
          {[-1, 1].map((d) => (
            <button key={d} type="button" onClick={() => turn(d)} aria-label={d < 0 ? "Previous machine" : "Next machine"} className="btn btn-glass !h-13 !min-h-0 !w-13 !p-0">
              <svg viewBox="0 0 16 16" className={`h-4 w-4 ${d < 0 ? "rotate-180" : ""}`} aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* the turntable */}
      <div className="relative mt-4 h-[23rem] select-none sm:h-[28rem] md:mt-2 md:h-[35rem]">
        <div className="absolute top-[38%] left-1/2 h-[70%] w-[min(92vw,60rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(126,166,255,0.2),transparent)]" aria-hidden="true" />
        {/* the model number stands behind the machine like a sign on the showroom wall */}
        <p key={m.model} className="show-sign display num pointer-events-none absolute inset-x-0 top-[4%] text-center text-[clamp(4.5rem,19vw,17rem)] leading-none whitespace-nowrap" aria-hidden="true">
          {m.model}
        </p>
        {!ready && (
          <div className="absolute inset-x-[12%] top-[6%] bottom-[10%]">
            <Image src={render(m.art)} alt={failed ? m.name : ""} fill sizes="(min-width: 768px) 50vw, 80vw" className="object-contain object-bottom" />
          </div>
        )}
        <canvas ref={canvas} role="img" aria-label={`${m.name}, shown on a 3D turntable with the other five machines. Drag sideways to turn it.`} className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`} />
        <p className="small glass pointer-events-none absolute top-3 right-[5%] hidden rounded-full px-3.5 py-1.5 text-white/75 md:block">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" aria-hidden="true" />
          Live 3D. Drag to turn the showroom
        </p>
        {/* phone: arrows at the sides of the stage */}
        {[-1, 1].map((d) => (
          <button key={d} type="button" onClick={() => turn(d)} aria-label={d < 0 ? "Previous machine" : "Next machine"} className={`btn btn-glass !absolute bottom-12 !h-11 !min-h-0 !w-11 !p-0 md:!hidden ${d < 0 ? "left-4" : "right-4"}`}>
            <svg viewBox="0 0 16 16" className={`h-4 w-4 ${d < 0 ? "rotate-180" : ""}`} aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>

      {/* the plate in front of the turntable: what this machine is, and its four numbers */}
      <div className="wrap relative -mt-6 md:-mt-14">
        <div className="show-plate glass rounded-[1.75rem] p-5 md:rounded-[2.25rem] md:p-7">
          <div key={m.slug} className="show-swap grid gap-6 lg:grid-cols-[1.15fr_1.3fr_auto] lg:items-center lg:gap-10">
            <div>
              <p className="small num flex items-center gap-3 text-soft">
                <span className="rounded-full bg-accent px-3 py-1 font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_3px_0_#b23a0e]">{m.model}</span>
                {index + 1} of {machines.length}
              </p>
              <h3 className="display t-md mt-3.5">{m.name}</h3>
              <p className="small mt-1.5 max-w-sm text-soft">{m.line}</p>
            </div>
            <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {facts.map(([k, v]) => (
                <div key={k} className="show-fact rounded-2xl px-3.5 py-3">
                  <dt className="text-[0.72rem] text-mute">{k}</dt>
                  <dd className="num mt-1 text-[0.95rem] leading-snug font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/machines/${m.slug}`} className="btn btn-white">
              See this machine
              <span className="btn-ico" aria-hidden="true">
                <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
                </svg>
              </span>
            </Link>
          </div>
        </div>

        {/* model numbers: tap one and the ring brings it round */}
        <div className="no-scrollbar -mx-[5vw] mt-5 flex gap-2 overflow-x-auto px-[5vw] pb-3 md:mx-0 md:justify-center md:px-0">
          {machines.map((x, i) => (
            <button key={x.slug} type="button" onClick={() => pick(i)} aria-label={`Show ${x.name}`} aria-current={i === index ? "true" : undefined} className={`show-tab small num relative shrink-0 overflow-hidden rounded-full px-4 py-2.5 font-medium ${i === index ? "is-on" : ""}`}>
              {x.model}
              {i === index && <span key={`${index}-${auto && inView}`} className={`show-fill ${auto && inView && ready ? "run" : ""}`} style={{ animationDuration: `${AUTO_MS}ms` }} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}