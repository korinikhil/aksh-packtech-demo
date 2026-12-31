"use client";

import { useEffect, useRef, useState } from "react";
import Machine3D, { type Hotspot } from "./Machine3D";
import Tilt from "./Tilt";

// Each point is fixed to a place on the 3D model (x, y, z in metres from the centre of the machine's base).
const points: { title: string; body: string; at: Hotspot["at"] }[] = [
  {
    title: "Stainless steel wherever food touches",
    body: "Hopper, filler and chute are SS 304 as standard, SS 316 for salt, pickle and pharma. Nothing painted goes near the product.",
    at: [0, 2.12, 0.72],
  },
  {
    title: "Servo drives, not cams and chains",
    body: "Every station is moved by its own servo motor. Nothing to grease, nothing to re-time, and the print lands in the same place on every pouch.",
    at: [0, 1.58, 0],
  },
  {
    title: "Change pack size in twenty minutes",
    body: "Set the gripper width, pick the recipe on screen, and run. One operator, no tools, 99 recipes stored.",
    at: [0.76, 1.34, 0.05],
  },
  {
    title: "Guarded and interlocked",
    body: "Press the red button or open any door and the carousel stops before your hand reaches it. The interlocks are wired, not programmed.",
    at: [0.6, 0.78, 0.68],
  },
];

const TOUR_MS = 5200;

// A live 3D model of the rotary pouch machine on a turntable. Drag it to look from any side, take it apart, stop and start it.
// The four points take turns by themselves: the camera flies to each part and its card lifts.
// The tour stops the moment someone picks a point or takes hold of the machine.
export default function Inside() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const [tour, setTour] = useState(true);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.3 });
    if (section.current) io.observe(section.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!tour || !inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % points.length), active < 0 ? 2600 : TOUR_MS);
    return () => clearTimeout(t);
  }, [tour, inView, active]);

  const stage = useRef<HTMLDivElement>(null);
  const pick = (i: number) => {
    setTour(false);
    setActive(i);
    // on a phone the cards sit under the model: bring the model back into view so the camera move is seen
    const r = stage.current?.getBoundingClientRect();
    if (r && i >= 0 && window.innerWidth < 1024 && r.top < 60) window.scrollTo({ top: window.scrollY + r.top - 84, behavior: "smooth" });
  };

  return (
    <section ref={section} id="inside" className="on-light rounded-[2rem] py-20 md:rounded-[3.5rem] md:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2 className="display lit t-xl">
            Built like the plant <span className="block opacity-50">depends on it.</span>
          </h2>
          <p className="max-w-md text-soft lg:justify-self-end" data-reveal="up">
            This is the AP-R8 rotary pouch machine, live in 3D. Turn it, zoom in, take it apart, or tap a number to see what each part does.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-[1.25fr_1fr] lg:gap-7">
          <div ref={stage} className="stage slab relative aspect-[4/4.6] rounded-[1.75rem] sm:aspect-square md:rounded-[2.5rem] lg:aspect-auto lg:min-h-[40rem]" data-reveal="zoom" onPointerDown={() => setTour(false)}>
            <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(closest-side,rgba(126,166,255,0.22),transparent)]" aria-hidden="true" />
              <div className="grid-floor absolute inset-x-[-25%] top-[70%] h-[70%]" aria-hidden="true" />
              {/* the number of the point being shown, large on the back wall */}
              <p key={active} className="show-sign display num pointer-events-none absolute top-[6%] right-[6%] text-[clamp(6rem,17vw,13rem)] leading-none" aria-hidden="true">
                {active < 0 ? "R8" : `0${active + 1}`}
              </p>
              <Machine3D kind="rotary" poster="/renders/rotary.webp" label="AP-R8 rotary pouch machine" hotspots={points.map((p) => ({ label: p.title, at: p.at }))} active={active} onPick={pick} className="absolute inset-0" />
            </div>
            <p className="small glass pointer-events-none absolute top-4 left-4 rounded-full px-3.5 py-1.5 text-white/85 md:top-6 md:left-6">AP-R8</p>
          </div>

          <ul className="grid content-start gap-5" data-stagger="left">
            {points.map((p, i) => {
              const on = i === active;
              return (
                <li key={p.title}>
                  <Tilt max={7} className={`tile rounded-[1.5rem] ${on ? "tile-navy tile-on" : "tile-paper"}`}>
                    <button type="button" onClick={() => pick(on ? -1 : i)} aria-expanded={on} className="flex w-full gap-4 rounded-[inherit] p-5 text-left [transform-style:preserve-3d] md:p-6">
                      <span className={`pop-sm small num grid h-9 w-9 shrink-0 place-items-center rounded-full font-medium text-white transition-colors duration-300 ${on ? "bg-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_3px_0_#b23a0e]" : "bg-navy shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_3px_0_#03061a]"}`}>{i + 1}</span>
                      <span className="pop-sm block min-w-0 flex-1">
                        <span className="display t-md block">{p.title}</span>
                        <span className="grid transition-[grid-template-rows,opacity] duration-500 ease-out" style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}>
                          <span className="overflow-hidden">
                            <span className="small block pt-2 text-white/75">{p.body}</span>
                          </span>
                        </span>
                        {!on && <span className="small mt-1.5 block text-mute">Show on the machine</span>}
                        {on && tour && inView && <span key={i} className="tour-fill" style={{ animationDuration: `${TOUR_MS}ms` }} aria-hidden="true" />}
                      </span>
                    </button>
                  </Tilt>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}