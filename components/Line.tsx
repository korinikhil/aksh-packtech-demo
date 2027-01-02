"use client";

import { useEffect, useRef, useState } from "react";
import { stations } from "@/lib/site";
import type { ModelKind } from "@/lib/models";
import Shot from "./Shot";
import { startScene } from "@/lib/sceneQueue";

type Api = { focus(i: number): void; dispose(): void };
const STEP_MS = 5600;

// A complete line, running, in one live 3D scene. The four stations stand in order on one floor,
// a track of light shows the product's way through them, and the camera travels from one to the next.
// It tours by itself until someone picks a station or takes hold of the scene.
export default function Line() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const api = useRef<Api | null>(null);
  const [step, setStep] = useState(-1); // -1 is the whole line
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    let alive = true;
    const build = async () => {
      try {
        const { createLine } = await import("@/lib/lineScene");
        if (!alive || !canvas.current) return;
        api.current = createLine(canvas.current, stations.map((s) => s.art as ModelKind), {
          place(i, x, y, show) {
            const el = labels.current[i];
            if (!el) return;
            el.style.transform = `translate(${x}px, ${y}px)`;
            el.style.opacity = show ? "1" : "0";
            el.style.pointerEvents = show ? "auto" : "none";
          },
          touched: () => setAuto(false),
        });
        setReady(true);
      } catch {
        setFailed(true);
      }
    };
    // built when the visitor gets near it, or quietly while the page is idle: see lib/sceneQueue.ts
    const cancel = section.current ? startScene(section.current, build) : () => {};
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.3 });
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
    api.current?.focus(step);
  }, [step, ready]);

  // the tour: the whole line first, then each station in turn, then round again
  useEffect(() => {
    if (!auto || !inView || !ready || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setStep((s) => (s + 2) % (stations.length + 1) - 1), step < 0 ? 4200 : STEP_MS);
    return () => clearTimeout(t);
  }, [auto, inView, ready, step]);

  const pick = (i: number) => {
    setAuto(false);
    setStep(i);
  };
  const s = step >= 0 ? stations[step] : null;

  return (
    <section ref={section} className="on-light rounded-t-[2rem] pt-20 pb-16 md:rounded-t-[3.5rem] md:pt-32 md:pb-24">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 className="display lit t-xl">
            From loose product <span className="block opacity-50">to a taped case.</span>
          </h2>
          <p className="max-w-md text-soft lg:justify-self-end" data-reveal="up">
            A complete line is four stations. This one is running: follow the light to see what each station does to a pouch on its way to the truck.
          </p>
        </div>

        {/* the line */}
        <div className="stage slab relative mt-12 h-[24rem] rounded-[1.75rem] select-none sm:h-[28rem] md:mt-16 md:h-[36rem] md:rounded-[2.5rem]" data-reveal="zoom">
          <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
            <div className="absolute inset-x-[10%] top-[10%] bottom-[20%] rounded-full bg-[radial-gradient(closest-side,rgba(126,166,255,0.2),transparent)]" aria-hidden="true" />
            {/* which station, large on the back wall */}
            <p key={step} className="show-sign display num pointer-events-none absolute top-[5%] right-[5%] text-[clamp(5rem,15vw,12rem)] leading-none" aria-hidden="true">
              {step < 0 ? "1–4" : `0${step + 1}`}
            </p>
            {!ready && (
              <div className="absolute inset-[14%]">
                <Shot art={stations[1].art} alt={failed ? "Form, fill and seal machine" : ""} sizes="(min-width: 768px) 60vw, 80vw" className="absolute inset-0" />
              </div>
            )}
            <canvas ref={canvas} role="img" aria-label="A complete packing line running in 3D: weigher, form fill seal machine, checkweigher and case packer in a row. Drag to look round it." className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`} />
            {/* a numbered flag above each station; tap one to go there */}
            {ready &&
              stations.map((x, i) => (
                <button key={x.title} ref={(n) => { labels.current[i] = n; }} type="button" onClick={() => pick(i)} aria-label={`Go to station ${i + 1}: ${x.title}`} className="absolute top-0 left-0 opacity-0 transition-opacity duration-300">
                  <span className={`line-flag small num ${i === step ? "is-on" : ""}`}>
                    <b>{i + 1}</b>
                    <span className={i === step || step < 0 ? "" : "max-md:hidden"}>{x.title}</span>
                  </span>
                </button>
              ))}
          </div>
          <p className="small glass pointer-events-none absolute top-4 left-4 rounded-full px-3.5 py-1.5 text-white/85 md:top-6 md:left-6">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" aria-hidden="true" />
            Live 3D. Drag to look round
          </p>
        </div>

        {/* the stepper: whole line, then the four stations, joined by a rail that fills */}
        <div className="relative mt-8 md:mt-10">
          <div className="no-scrollbar -mx-[5vw] flex gap-2.5 overflow-x-auto px-[5vw] pb-3 md:mx-0 md:grid md:grid-cols-5 md:gap-4 md:overflow-visible md:px-0">
            {[{ title: "Whole line" }, ...stations].map((x, k) => {
              const i = k - 1;
              const on = i === step;
              return (
                <button key={x.title} type="button" onClick={() => pick(i)} aria-current={on ? "step" : undefined} className={`line-key relative shrink-0 overflow-hidden rounded-2xl px-4 py-3 text-left md:px-5 md:py-4 ${on ? "is-on" : ""}`}>
                  <span className="small num block opacity-60">{i < 0 ? "All" : `Station ${i + 1}`}</span>
                  <span className="display mt-0.5 block text-[1.05rem] whitespace-nowrap md:text-[1.25rem]">{x.title}</span>
                  {on && auto && inView && ready && <span key={step} className="show-fill run" style={{ animationDuration: `${i < 0 ? 4200 : STEP_MS}ms` }} aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {/* what the chosen station does */}
          <div className="tile tile-paper mt-3 rounded-[1.5rem] p-5 md:mt-5 md:rounded-[2rem] md:p-8">
            <div key={step} className="show-swap grid gap-5 md:grid-cols-[1fr_auto] md:items-center md:gap-12">
              <div>
                <h3 className="display t-lg">{s ? s.title : "Four stations, one operator"}</h3>
                <p className="mt-2 max-w-2xl text-soft">{s ? s.text : "Product goes in loose at the top of the weigher and leaves at the far end in a taped case. Pick a station, or just watch: the camera walks the line by itself."}</p>
              </div>
              <p className="display num text-accent md:text-right">
                <span className="block text-[clamp(1.7rem,3.4vw,2.9rem)] whitespace-nowrap">{s ? s.fact : "120 packs a minute"}</span>
                <span className="small mt-1 block font-normal text-soft">{s ? `Station ${step + 1} of ${stations.length}` : "From weigher to truck"}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}