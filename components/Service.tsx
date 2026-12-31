"use client";

import { useEffect, useRef, useState } from "react";
import { company, faqs, waLink } from "@/lib/site";
import Tilt from "./Tilt";

const STEP_MS = 4600;
const timeline = [
  { when: "Before you order", title: "A free trial with your product", text: "Send 2 kg of product and a sample pack. You get a video of it running, with the real speed and accuracy.", icon: "play" },
  { when: "Week 4 to 6", title: "Built, then run for you", text: "You, or someone you trust, watch the machine run for a full hour in our factory before it is loaded.", icon: "gear" },
  { when: "Day 1 to 3 on site", title: "Installed, and your team trained", text: "The engineers who built it set it up and train two of your operators on changeovers and cleaning.", icon: "tool" },
  { when: "Every day after", title: "An engineer within the hour", text: "A service engineer joins a video call within 60 minutes. Common spares leave Ahmedabad the same day.", icon: "call" },
] as const;

// Small drawings that move while their step is the chosen one.
function Icon({ kind }: { kind: (typeof timeline)[number]["icon"] }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 32 32" className={`svc-ico svc-${kind}`} aria-hidden="true">
      {kind === "play" && (
        <>
          <circle cx="16" cy="16" r="11" {...p} className="ring" />
          <path d="M13.5 11.5v9l7-4.5z" fill="currentColor" />
        </>
      )}
      {kind === "gear" && (
        <g className="spin">
          <circle cx="16" cy="16" r="4" {...p} />
          <path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M24.5 7.5l-2.8 2.8M10.3 21.7l-2.8 2.8" {...p} />
        </g>
      )}
      {kind === "tool" && (
        <g className="swing">
          <path d="M20.5 5a6 6 0 0 0-5.6 8.2L6 22.1a2.7 2.7 0 0 0 3.9 3.9l8.9-8.9A6 6 0 0 0 27 11.500l-3.700 3.700-3.500-.900-.900-3.500L22.600 7.100A6 6 0 0 0 20.500 5z" {...p} />
        </g>
      )}
      {kind === "call" && (
        <>
          <path d="M9 6h4l2 5-2.500 1.800a11 11 0 0 0 5.700 5.700L20 16l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 7 8a2 2 0 0 1 2-2z" {...p} />
          <path d="M20 6a6 6 0 0 1 6 6" {...p} className="wave w1" />
          <path d="M20 10a2 2 0 0 1 2 2" {...p} className="wave w2" />
        </>
      )}
    </svg>
  );
}

// What happens after you order, as a row of raised blocks on a rail. A small carton, built in CSS 3D,
// rides the rail from one step to the next and the rail fills behind it. Below, the questions buyers ask.
// No WebGL here on purpose: the page already runs six live scenes, so this one is light.
export default function Service({ part = "all" }: { part?: "all" | "steps" | "faq" }) {
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const [turns, setTurns] = useState(0);
  const [open, setOpen] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.2 });
    if (list.current) io.observe(list.current);
    return () => io.disconnect();
  }, []);

  // where the carton stands: on the mark of the chosen step (layout positions, so reveals and tilts do not disturb it)
  useEffect(() => {
    const place = () => {
      const m = marks.current[step];
      const li = m?.parentElement;
      if (!m || !li) return;
      setAt({ x: li.offsetLeft + m.offsetLeft, y: li.offsetTop + m.offsetTop });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [step]);

  useEffect(() => {
    if (!auto || !inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go((step + 1) % timeline.length), STEP_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, inView, step]);

  const go = (i: number) => {
    setStep(i);
    setTurns((t) => t + 1);
  };
  const pick = (i: number) => {
    setAuto(false);
    go(i);
  };

  return (
    <section ref={section} id={part === "faq" ? "questions" : "service"} className={`wrap ${part === "all" ? "py-24 md:py-36" : "py-16 md:py-24"}`}>
      {part !== "faq" && (
      <>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
        <h2 className="display lit t-xl max-w-[18ch]">
          We stay <span className="block opacity-50">after the truck leaves.</span>
        </h2>
        <p className="max-w-md text-soft lg:justify-self-end" data-reveal="up">
          Four things happen between your first call and your thousandth shift. Follow the carton.
        </p>
      </div>

      <ol ref={list} className="svc relative mt-20 grid gap-5 max-lg:pl-14 lg:mt-28 lg:grid-cols-4 lg:gap-6" data-stagger="up">
        {timeline.map((t, i) => (
          <li key={t.when} className={`svc-step relative ${i < step ? "is-done" : ""} ${i === step ? "is-on" : ""}`}>
            {/* the mark on the rail, and the stretch of rail to the next mark */}
            <span ref={(n) => { marks.current[i] = n; }} className="svc-mark" aria-hidden="true" />
            {i < timeline.length - 1 && <span className="svc-rail" aria-hidden="true"><i style={i === step && auto && inView ? { transitionDuration: `${STEP_MS}ms` } : undefined} className={i === step && auto && inView ? "run" : ""} /></span>}
            <Tilt max={8} className="svc-tile h-full rounded-[1.6rem]">
              <button type="button" onClick={() => pick(i)} aria-current={i === step ? "step" : undefined} className="flex h-full w-full flex-col rounded-[inherit] p-5 text-left [transform-style:preserve-3d] md:p-6">
                <span className="pop-sm flex items-center justify-between gap-3">
                  <span className="svc-when small rounded-full px-3 py-1">{t.when}</span>
                  <span className="svc-seat grid h-11 w-11 shrink-0 place-items-center rounded-full">
                    <Icon kind={t.icon} />
                  </span>
                </span>
                <span className="display t-md pop-sm mt-7 block">{t.title}</span>
                <span className="small mt-3 block text-soft">{t.text}</span>
                <span className="svc-num display num mt-auto block pt-6 text-right text-[3.4rem] leading-none" aria-hidden="true">0{i + 1}</span>
              </button>
            </Tilt>
          </li>
        ))}
        {/* the carton that rides the rail */}
        <li className="svc-rider" style={{ transform: `translate(${at.x}px, ${at.y}px)` }} aria-hidden="true">
          <span className="svc-shadow" />
          <span className="svc-bob">
            <span className="crate" style={{ transform: `rotateX(-24deg) rotateY(${turns * 90 + 32}deg)` }}>
              {["f", "b", "l", "r", "t", "u"].map((f) => (
                <i key={f} className={`crate-${f}`} />
              ))}
            </span>
          </span>
        </li>
      </ol>
      </>
      )}

      {/* questions */}
      {part !== "steps" && (
      <div className={`grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16 ${part === "all" ? "mt-28 md:mt-40" : ""}`}>
        <div>
          <h2 className="display lit t-lg max-w-[12ch]">
            Asked before <span className="block opacity-50">every order.</span>
          </h2>
          <div className="mt-8 max-w-sm" data-reveal="up">
            <Tilt max={7} className="tile tile-accent rounded-[1.6rem] p-6">
              <p className="display t-md pop-sm">Something else on your mind?</p>
              <p className="small mt-2 text-white/85">Ask an engineer, not a salesperson. You get an answer the same working day.</p>
              <div className="pop-sm mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a href={waLink("Hello, I have a question about your packaging machines.")} target="_blank" rel="noopener noreferrer" className="btn btn-navy">
                  Ask on WhatsApp
                  <span className="btn-ico !bg-white/15" aria-hidden="true">
                    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
                    </svg>
                  </span>
                </a>
                <span className="small num font-medium">{company.phoneDisplay}</span>
              </div>
            </Tilt>
          </div>
        </div>
        <ul className="grid content-start gap-3.5" data-stagger="up">
          {faqs.map(([q, a], i) => {
            const on = i === open;
            return (
              <li key={q}>
                <div className={`ind-row rounded-[1.35rem] ${on ? "is-on" : ""}`}>
                  <button type="button" onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} className="t-md display flex w-full items-center justify-between gap-6 px-5 py-5 text-left md:px-6">
                    {q}
                    <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all duration-300 ${on ? "rotate-180 bg-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_3px_0_#b23a0e]" : "bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_3px_0_rgba(0,0,0,0.35)]"}`} aria-hidden="true">
                      <span className="absolute h-px w-3 bg-current" />
                      <span className={`absolute h-3 w-px bg-current transition-transform duration-300 ${on ? "rotate-90" : ""}`} />
                    </span>
                  </button>
                  <div className="grid transition-[grid-template-rows,opacity] duration-500 ease-out" style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}>
                    <div className="overflow-hidden">
                      <p className="max-w-xl px-5 pb-6 text-soft md:px-6">{a}</p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      )}
    </section>
  );
}