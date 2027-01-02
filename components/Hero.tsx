"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { company, waLink } from "@/lib/site";
import type { AnchorId, Mode, Stats, createHeroScene } from "@/lib/heroScene";
import { holdScenes } from "@/lib/sceneQueue";

const PER_CARTON = 10;
const SPEED = { min: 40, max: 180, step: 20, start: 120 };

const steps = ["Product waits in the hopper", "A weighed dose drops down the tube", "Film is sealed into a bag round it", "Jaws seal the top, cut, and it drops"];

// The hero is a working packing line in live 3D (the scene itself is in lib/heroScene.ts).
//  - tap the hopper to see product flowing inside it
//  - tap the touch screen to change the machine's speed
//  - tap a pouch to pick it up and read what is printed on it
//  - every tenth pouch fills a carton, which is sealed and stacked on the pallet by itself
export default function Hero() {
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<Partial<Record<AnchorId, HTMLDivElement | null>>>({});
  const scene = useRef<ReturnType<typeof createHeroScene> | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mode, setModeState] = useState<Mode>("run");
  const [speed, setSpeedState] = useState(SPEED.start);
  const [running, setRunningState] = useState(true);
  const [stats, setStats] = useState<Stats>({ packed: 0, inBox: 0, cartons: 0 });
  const [step, setStep] = useState(2);
  const quote = waLink(`Hello ${company.name}, I need a quote for a packaging machine.`);

  const setMode = (m: Mode) => {
    setModeState(m);
    scene.current?.setMode(m);
  };
  const setSpeed = (n: number) => {
    const v = Math.max(SPEED.min, Math.min(SPEED.max, n));
    setSpeedState(v);
    scene.current?.setSpeed(v);
  };
  const setRunning = (on: boolean) => {
    setRunningState(on);
    scene.current?.setRunning(on);
  };

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true;

    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.fromTo(".hero-line", { yPercent: 115 }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.12, delay: 0.15 });
      gsap.fromTo(".hero-fade", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.09, delay: 0.9 });
    }, panel);

    // the scenes further down the page wait until this one is on screen
    const release = holdScenes();
    (async () => {
      try {
        const { createHeroScene } = await import("@/lib/heroScene");
        if (!alive || !canvas.current || !panel.current) return;
        scene.current = createHeroScene(canvas.current, panel.current, {
          place: (id, x, y, show) => {
            const el = tags.current[id];
            if (!el) return;
            el.style.transform = `translate(${x}px, ${y}px)`;
            el.style.opacity = show ? "1" : "0";
            el.style.pointerEvents = show ? "" : "none";
          },
          stats: setStats,
          mode: setModeState,
          step: setStep,
        });
        setReady(true);
      } catch {
        setFailed(true); // this device cannot draw 3D: show the still picture instead
      } finally {
        release();
      }
    })();

    return () => {
      alive = false;
      release();
      ctx.revert();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const labels: { id: AnchorId; text: string; go?: Mode; phone?: boolean }[] = [
    { id: "hopper", text: mode === "inside" ? "Looking inside" : "See inside the fill", go: "inside", phone: true },
    { id: "screen", text: `${speed} a minute: set speed`, go: "screen", phone: true },
    { id: "pouch", text: "Pick up a pouch", go: "inspect", phone: true },
    { id: "carton", text: `${stats.inBox} of ${PER_CARTON} in this carton` },
  ];
  const round = "grid h-12 w-12 place-items-center rounded-full bg-white/10 text-xl transition-colors hover:bg-accent disabled:opacity-30 disabled:hover:bg-white/10";

  return (
    <section>
      <div ref={panel} className="relative isolate h-[100svh] max-h-[68rem] min-h-[40rem] overflow-hidden bg-navy-deep text-white md:min-h-[44rem]">
        {/* the studio: a cool light behind the machine, a warm one low on the left, a pool of light on the floor */}
        <div className="absolute inset-0 -z-10" style={{ background: "radial-gradient(55% 60% at 64% 42%, #24388a 0%, #101b4a 45%, #060b20 100%)" }} aria-hidden="true" />
        <div className="absolute -bottom-40 -left-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-accent/25 blur-[120px]" aria-hidden="true" />
        <div className="absolute bottom-[6%] left-1/2 -z-10 h-[16%] w-[70%] -translate-x-1/2 rounded-[100%] bg-white/[0.08] blur-3xl md:left-[64%] md:w-[42%]" aria-hidden="true" />
        {failed && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/hero/poster.jpg" alt="Form fill seal machine with pouches on its belt" className="absolute inset-0 -z-10 h-full w-full object-cover object-[68%_50%] mix-blend-lighten" />
        )}

        {/* the headline stands behind the machine */}
        <h1 className={`hero-head display absolute top-[5.75rem] left-[5%] text-[clamp(3.1rem,9.4vw,10.5rem)] leading-[0.9] transition-opacity duration-700 sm:top-[13%] ${mode === "run" ? "" : "opacity-20"}`}>
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="hero-line block">Built to</span>
          </span>
          <span className="block overflow-hidden pb-[0.16em]">
            <span className="hero-line block text-white/40">keep running.</span>
          </span>
        </h1>

        <canvas ref={canvas} role="img" aria-label="A live 3D packing line: the machine drops pouches, cartons fill, are sealed and stacked. Drag to turn it." className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-bg via-bg/40 to-transparent" aria-hidden="true" />

        {/* labels fixed to parts of the machine: tap one, or tap the part itself */}
        {ready &&
          labels.map((l) => (
            <div
              key={l.id}
              ref={(n) => {
                tags.current[l.id] = n;
              }}
              className={`absolute top-0 left-0 opacity-0 transition-opacity duration-500 ${l.phone ? "" : "hidden md:block"} ${mode !== "run" && mode !== l.go ? "invisible" : ""}`}
            >
              <span className="pulse pointer-events-none absolute -top-1.5 -left-1.5 h-3 w-3 rounded-full bg-accent" />
              <span className="pointer-events-none absolute top-0 left-0 h-px w-8 origin-left -rotate-[32deg] bg-white/50 md:w-12" />
              {l.go ? (
                <button type="button" onClick={() => setMode(mode === l.go ? "run" : l.go!)} className="glass small absolute bottom-3.5 left-6 rounded-full px-3.5 py-2 font-medium whitespace-nowrap text-white transition-colors hover:bg-accent md:bottom-5 md:left-9">
                  {l.text}
                </button>
              ) : (
                <span className="glass small num pointer-events-none absolute bottom-3.5 left-6 rounded-full px-3.5 py-2 whitespace-nowrap text-white/90 md:bottom-5 md:left-9">{l.text}</span>
              )}
            </div>
          ))}

        <div className="pointer-events-none absolute inset-x-[5%] bottom-[max(7%,3.25rem)] flex items-end justify-between gap-8">
          <div className="pointer-events-auto w-full max-w-[25rem]">
            {mode === "run" && (
              <>
                <p className="hero-fade hidden max-w-[21rem] text-[0.98rem] text-white/70 sm:block">
                  {company.name} builds form fill seal machines, weighers and complete packing lines in {company.city}. This one is live: tap the hopper, the screen or a pouch.
                </p>
                <p className="hero-fade small glass num mb-4 inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-white/80 sm:hidden">
                  <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                  {stats.packed} pouches, {stats.cartons} {stats.cartons === 1 ? "carton" : "cartons"} sealed
                </p>
                <div className="hero-fade mt-6 flex gap-2.5 max-sm:mt-0 max-sm:[&>*]:flex-1 max-sm:[&>*]:px-3">
                  <a href={quote} target="_blank" rel="noopener" className="btn btn-white btn-live">
                    <span>
                      Get a quote<span className="max-sm:hidden"> on WhatsApp</span>
                    </span>
                    <span className="btn-ico" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" /></svg></span>
                  </a>
                  <Link href="/#machines" className="btn btn-glass">
                    See the machines
                    <span className="contents max-sm:hidden"><span className="btn-ico" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" /></svg></span></span>
                  </Link>
                </div>
              </>
            )}

            {/* what is happening inside the fill */}
            {mode === "inside" && (
              <div className="glass rounded-[1.5rem] p-4 sm:p-5">
                <p className="display t-md">Inside the fill, {speed} times a minute</p>
                <ol className="mt-2 space-y-0.5 sm:mt-3 sm:space-y-1.5">
                  {steps.map((text, i) => {
                    const on = i === 0 || i + 1 === step;
                    return (
                      <li key={text} className={`small flex items-center gap-3 rounded-xl px-2.5 py-1 transition-colors duration-200 sm:py-1.5 ${i + 1 === step ? "bg-accent text-white" : on ? "text-white" : "text-white/45"}`}>
                        <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-[0.75rem]">{i + 1}</span>
                        {text}
                      </li>
                    );
                  })}
                </ol>
                <button type="button" onClick={() => setMode("run")} className="btn btn-white mt-3 !min-h-10 w-full sm:mt-4">
                  Close the machine up
                </button>
              </div>
            )}

            {/* the machine's touch screen */}
            {mode === "screen" && (
              <div className="glass rounded-[1.5rem] p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="display t-md">AP-V240 touch screen</p>
                  <span className={`small rounded-full px-2.5 py-1 font-medium ${running ? "bg-[#22c55e] text-[#052e13]" : "bg-[#ef4444] text-white"}`}>{running ? "Running" : "Stopped"}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 sm:mt-4">
                  <button type="button" className={round} onClick={() => setSpeed(speed - SPEED.step)} disabled={speed <= SPEED.min} aria-label="Slower">
                    −
                  </button>
                  <p className="text-center" aria-live="polite">
                    <span className="display num block text-[2.6rem] leading-none sm:text-[3.4rem]">{speed}</span>
                    <span className="small text-white/60">pouches a minute</span>
                  </p>
                  <button type="button" className={round} onClick={() => setSpeed(speed + SPEED.step)} disabled={speed >= SPEED.max} aria-label="Faster">
                    +
                  </button>
                </div>
                <input type="range" min={SPEED.min} max={SPEED.max} step={SPEED.step} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Speed in pouches a minute" className="mt-4 hidden w-full accent-[var(--accent)] sm:block" />
                <dl className="small num mt-3 hidden grid-cols-3 gap-2 text-center sm:grid">
                  {[
                    ["Pouches", stats.packed],
                    ["In carton", `${stats.inBox}/${PER_CARTON}`],
                    ["Cartons", stats.cartons],
                  ].map(([k, val]) => (
                    <div key={k} className="rounded-xl bg-white/10 py-2">
                      <dd className="text-[1.1rem] font-medium">{val}</dd>
                      <dt className="text-white/55">{k}</dt>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4">
                  <button type="button" onClick={() => setRunning(!running)} className={`btn !min-h-10 ${running ? "bg-[#ef4444] text-white" : "bg-[#22c55e] text-[#052e13]"}`}>
                    {running ? "Stop" : "Start"}
                  </button>
                  <button type="button" onClick={() => setMode("run")} className="btn btn-glass !min-h-10">
                    Back to the line
                  </button>
                </div>
              </div>
            )}

            {/* a pouch in the hand */}
            {mode === "inspect" && (
              <div className="glass rounded-[1.5rem] p-4 sm:p-5">
                <p className="display t-md">Pouch no. {Math.max(stats.packed, 1)}, straight off the belt</p>
                <p className="small mt-1.5 text-white/70">Drag it to turn it over. The batch, date and packing speed are printed on the back.</p>
                <button type="button" onClick={() => setMode("run")} className="btn btn-white mt-3 !min-h-10 w-full sm:mt-4">
                  Put it back
                </button>
              </div>
            )}
          </div>

        </div>

        {/* running totals */}
        <div className={`hero-fade pointer-events-none absolute top-[8.75rem] right-[5%] hidden text-right lg:block ${mode === "run" ? "" : "invisible"}`} aria-hidden="true">
          <p className="display num text-[clamp(2.2rem,3.6vw,3.5rem)]">{String(stats.packed).padStart(4, "0")}</p>
          <p className="small mt-1 text-white/60">
            pouches packed, <span className="num text-white">{stats.cartons}</span> {stats.cartons === 1 ? "carton" : "cartons"} sealed
          </p>
        </div>

        <p className="hero-fade small glass pointer-events-none absolute top-[5.25rem] right-[5%] hidden items-center gap-2 rounded-full px-3.5 py-1.5 text-white/75 lg:flex" aria-hidden="true">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          Live 3D. Drag to turn, tap a part to open it
        </p>
      </div>
    </section>
  );
}