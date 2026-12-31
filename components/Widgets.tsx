"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { machines } from "@/lib/site";
import Shot from "./Shot";
import Tilt from "./Tilt";
import { Arrow, Tick } from "./Kit";

/* --------------------------------------------------------------------------
   Tabs: a row of raised keys and one plate that changes with them.
   -------------------------------------------------------------------------- */
export function Tabs({ items, light = false, auto = 0 }: { items: { label: string; title: string; text: string; points: string[] }[]; light?: boolean; auto?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [run, setRun] = useState(auto > 0);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.4 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!run || !inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % items.length), auto);
    return () => clearTimeout(t);
  }, [run, inView, i, auto, items.length]);
  const it = items[i];

  return (
    <div ref={box}>
      <div className="no-scrollbar -mx-[5vw] flex gap-2.5 overflow-x-auto px-[5vw] pb-3 md:mx-0 md:flex-wrap md:overflow-visible md:px-0" role="tablist">
        {items.map((x, k) => (
          <button
            key={x.label}
            type="button"
            role="tab"
            aria-selected={k === i}
            onClick={() => {
              setRun(false);
              setI(k);
            }}
            className={`${light ? "line-key" : "show-tab"} small relative shrink-0 overflow-hidden rounded-full px-5 py-3 font-medium ${k === i ? "is-on" : ""}`}
          >
            {x.label}
            {k === i && run && inView && <span key={i} className="show-fill run" style={{ animationDuration: `${auto}ms` }} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className={`mt-4 rounded-[1.75rem] p-6 md:rounded-[2.25rem] md:p-10 ${light ? "tile tile-paper" : "show-plate glass"}`} role="tabpanel">
        <div key={i} className="show-swap grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          <div>
            <p className={`show-sign display num !text-left text-[4.5rem] leading-none ${light ? "sign-dark" : ""}`} aria-hidden="true">
              0{i + 1}
            </p>
            <h3 className="display t-lg mt-4">{it.title}</h3>
            <p className="mt-3 max-w-md text-soft">{it.text}</p>
          </div>
          <ul className="grid content-start gap-3">
            {it.points.map((p) => (
              <li key={p} className={`flex gap-3 rounded-2xl px-4 py-3.5 ${light ? "chip-3d" : "show-fact"}`}>
                <Tick />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Finder: two questions, then the machine that fits.
   -------------------------------------------------------------------------- */
const forms = ["Powder", "Granules or pieces", "Liquid or paste", "Already packed"] as const;
const packsFor: Record<(typeof forms)[number], string[]> = {
  Powder: ["Pouch from a film roll", "Ready-made pouch"],
  "Granules or pieces": ["Pouch from a film roll", "Ready-made pouch"],
  "Liquid or paste": ["Bottle, jar or tin", "Ready-made pouch"],
  "Already packed": ["Check the weight", "Put into cases"],
};
const answer: Record<string, { slug: string; note: string; also?: string }> = {
  "Powder|Pouch from a film roll": { slug: "vertical-form-fill-seal", note: "With a servo auger filler on top. The lowest cost per pack for flour, masala and milk powder." },
  "Powder|Ready-made pouch": { slug: "rotary-pouch-packing", note: "With an auger filler and dust extraction at the pouch mouth. For premium packs with a zipper." },
  "Granules or pieces|Pouch from a film roll": { slug: "vertical-form-fill-seal", note: "Fed by the multihead weigher, so every pouch lands within a gram.", also: "multihead-weigher" },
  "Granules or pieces|Ready-made pouch": { slug: "rotary-pouch-packing", note: "Fed by the multihead weigher. The usual choice for dry fruit, tea and coffee.", also: "multihead-weigher" },
  "Liquid or paste|Bottle, jar or tin": { slug: "liquid-filling", note: "Piston filling for oil, ghee, sauce and cleaners, with nozzles that dive into the bottle." },
  "Liquid or paste|Ready-made pouch": { slug: "rotary-pouch-packing", note: "With a liquid or paste filler in place of the weigher. For spout and stand-up pouches." },
  "Already packed|Check the weight": { slug: "checkweigher", note: "Weighs every pack on the moving belt and removes the ones outside your limits." },
  "Already packed|Put into cases": { slug: "case-packer", note: "Erects the case, loads packs by count and tapes it shut." },
};

export function Finder() {
  const [form, setForm] = useState<(typeof forms)[number]>("Granules or pieces");
  const [pack, setPack] = useState("Pouch from a film roll");
  const options = packsFor[form];
  const chosen = options.includes(pack) ? pack : options[0];
  const a = answer[`${form}|${chosen}`];
  const m = machines.find((x) => x.slug === a.slug)!;
  const also = a.also ? machines.find((x) => x.slug === a.also) : null;
  const key = (on: boolean) => `line-key small rounded-full px-4 py-2.5 font-medium ${on ? "is-on" : ""}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
      <div className="grid content-start gap-8">
        <fieldset>
          <legend className="display t-md">1. What is your product like?</legend>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {forms.map((f) => (
              <button key={f} type="button" aria-pressed={f === form} onClick={() => setForm(f)} className={key(f === form)}>
                {f}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="display t-md">2. {form === "Already packed" ? "What should happen to it?" : "What goes on the shelf?"}</legend>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {options.map((p) => (
              <button key={p} type="button" aria-pressed={p === chosen} onClick={() => setPack(p)} className={key(p === chosen)}>
                {p}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="small max-w-sm text-soft">This is a first guide. Send us 2 kg of product and we will prove the choice on a real machine before you order.</p>
      </div>

      <Tilt max={6} className="tile tile-navy rounded-[1.75rem] md:rounded-[2.25rem]">
        <div key={m.slug + chosen} aria-live="polite" className="show-swap grid gap-6 p-6 [transform-style:preserve-3d] sm:grid-cols-[0.8fr_1fr] sm:items-center md:p-9">
          <div className="pop relative mx-auto aspect-square w-full max-w-[13rem]">
            <Shot art={m.art} sizes="220px" className="absolute inset-0" />
          </div>
          <div className="pop-sm">
            <p className="small num flex items-center gap-3 text-white/70">
              <span className="rounded-full bg-accent px-3 py-1 font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_3px_0_#b23a0e]">{m.model}</span>
              Our pick
            </p>
            <h3 className="display t-lg mt-3">{m.name}</h3>
            <p className="small mt-2.5 text-white/75">{a.note}</p>
            <p className="small num mt-4 text-white/90">
              {m.speed} · {m.range}
            </p>
            {also && (
              <p className="small mt-1 text-white/70">
                Pairs with the{" "}
                <Link href={`/machines/${also.slug}`} className="link text-white">
                  {also.name.toLowerCase()}
                </Link>
              </p>
            )}
            <Link href={`/machines/${m.slug}`} className="btn btn-white mt-6">
              See this machine <Arrow />
            </Link>
          </div>
        </div>
      </Tilt>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Dial: eight stations standing on a ring in CSS 3D. The ring turns to bring one to the front.
   -------------------------------------------------------------------------- */
export function Dial({ stations }: { stations: { name: string; text: string }[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(0); // keeps counting up so the ring always turns the same way
  const [run, setRun] = useState(true);
  const [inView, setInView] = useState(false);
  const n = stations.length;
  const i = ((turn % n) + n) % n;
  useEffect(() => {
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.35 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!run || !inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setTurn((v) => v + 1), 3800);
    return () => clearTimeout(t);
  }, [run, inView, turn]);
  const go = (k: number) => {
    setRun(false);
    let d = (((k - i) % n) + n) % n;
    if (d > n / 2) d -= n;
    setTurn(turn + d);
  };

  return (
    <div ref={box}>
      <div className="dial" style={{ "--n": n } as React.CSSProperties}>
        <div className="dial-ring" style={{ transform: `rotateX(-11deg) rotateY(${(-turn * 360) / n}deg)` }}>
          {stations.map((s, k) => {
            let d = Math.abs((((k - i) % n) + n) % n);
            if (d > n / 2) d = n - d;
            return (
              <button key={s.name} type="button" onClick={() => go(k)} aria-label={`Station ${k + 1}: ${s.name}`} aria-current={k === i ? "step" : undefined} className={`dial-card ${k === i ? "is-on" : ""}`} style={{ transform: `rotateY(${(k * 360) / n}deg) translateZ(var(--r))`, opacity: d === 0 ? 1 : d === 1 ? 0.75 : d === 2 ? 0.4 : 0.16 }}>
                <span className="display num block text-[2.2rem] leading-none">{k + 1}</span>
                <span className="display mt-2 block text-[1.05rem]">{s.name}</span>
              </button>
            );
          })}
        </div>
        <span className="dial-floor" aria-hidden="true" />
      </div>
      <div className="show-plate glass mx-auto mt-2 max-w-3xl rounded-[1.75rem] p-6 md:p-8">
        <div key={i} className="show-swap flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <p className="display num shrink-0 text-accent">
            <span className="text-[3.2rem] leading-none">0{i + 1}</span>
            <span className="small ml-2 font-normal text-soft">of {n}</span>
          </p>
          <div>
            <h3 className="display t-md">{stations[i].name}</h3>
            <p className="mt-2 text-soft">{stations[i].text}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 flex justify-center gap-3">
        {[-1, 1].map((d) => (
          <button key={d} type="button" onClick={() => go(i + d)} aria-label={d < 0 ? "Previous station" : "Next station"} className="btn btn-glass !h-12 !min-h-0 !w-12 !p-0">
            <svg viewBox="0 0 16 16" className={`h-4 w-4 ${d < 0 ? "rotate-180" : ""}`} aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}