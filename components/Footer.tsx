"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { company, machines, render, waLink } from "@/lib/site";
import { Logo } from "./Nav";
import Tilt from "./Tilt";

const explore = [
  ["Machines", "/machines"],
  ["Inside the machine", "/inside"],
  ["Industries", "/industries"],
  ["Service and support", "/service"],
  ["Get a quote", "/#quote"],
];

/** Shows the time at the factory and whether sales is open (Monday to Saturday, 9 am to 7 pm). */
function FactoryClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  if (!now) return <p className="small h-5" />;
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const hour = Number(get("hour"));
  const open = get("weekday") !== "Sun" && hour >= 9 && hour < 19;
  return (
    <p className="small num flex items-center gap-2.5 text-soft">
      <span className={`h-2 w-2 rounded-full ${open ? "pulse bg-[#3ddc84]" : "bg-white/30"}`} aria-hidden="true" />
      {open ? "Sales is open now" : "Sales is closed now"}, {get("hour")}:{get("minute")} in {company.city}
    </p>
  );
}

export default function Footer() {
  const quote = waLink(`Hello ${company.name}, I would like a free trial with my product.`);
  const tel = `tel:${company.phoneDisplay.replace(/\s/g, "")}`;

  return (
    <footer className="relative overflow-hidden bg-navy-deep pt-16 pb-28 md:pt-24 lg:pb-8">
      <div className="wrap">
        {/* last call to action, in the one loud colour */}
        <div className="cta-slab relative rounded-[2rem] text-white md:rounded-[2.75rem]" data-reveal="zoom">
          <div className="relative overflow-hidden rounded-[inherit] p-7 md:p-14">
          <div className="absolute -right-16 -bottom-24 h-80 w-80 rounded-full bg-[#ffb089]/60 blur-[80px]" aria-hidden="true" />
          <div className="absolute -top-24 -left-10 h-64 w-64 rounded-full bg-[#d63a00]/70 blur-[80px]" aria-hidden="true" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.5fr_1fr]">
            <div>
              <h2 className="display text-[clamp(2.1rem,4.6vw,4.25rem)]">
                See your product run <span className="block text-navy">before you pay.</span>
              </h2>
              <p className="mt-5 max-w-md text-white/90">Send 2 kg of your product. We run it on our floor and send you the video, the speed and the weight accuracy. The trial is free.</p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <a href={quote} target="_blank" rel="noopener" className="btn btn-navy">
                  Book a free trial
                  <span className="btn-ico !bg-white/15" aria-hidden="true">
                    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
                    </svg>
                  </span>
                </a>
                <a href={tel} className="btn btn-white num">
                  Call {company.phoneDisplay}
                </a>
              </div>
            </div>
            {/* the machine on a turntable of light; it leans toward the mouse */}
            <Tilt max={14} className="cta-stage mx-auto aspect-square w-full max-w-[13rem] md:max-w-[19rem]">
              <span className="cta-ring r1" aria-hidden="true" />
              <span className="cta-ring r2" aria-hidden="true" />
              <span className="cta-ring r3" aria-hidden="true" />
              <div className="pop float-slow absolute inset-0" aria-hidden="true">
                <Image src={render("rotary")} alt="" fill sizes="300px" className="object-contain object-bottom drop-shadow-[0_30px_30px_rgba(60,10,0,0.55)]" />
              </div>
              <span className="cta-tag pop small num" aria-hidden="true">Free trial</span>
            </Tilt>
          </div>
          </div>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-12 md:mt-24 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]" data-stagger="up">
          <div>
            <Logo />
            <p className="small mt-4 max-w-[18rem] text-soft">
              Packaging machines designed, built, installed and serviced from {company.city} since {company.since}.
            </p>
            <div className="mt-5">
              <FactoryClock />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 md:contents">
            <div>
              <p className="small text-mute">Machines</p>
              <ul className="small mt-4 space-y-3">
                {machines.map((m) => (
                  <li key={m.slug}>
                    <Link href={`/machines/${m.slug}`} className="link foot-link text-white/85 hover:text-white">
                      {m.name.replace(" machine", "")}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="small text-mute">Explore</p>
              <ul className="small mt-4 space-y-3">
                {explore.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="link foot-link text-white/85 hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <p className="small text-mute">Factory and sales</p>
            <address className="small num mt-4 space-y-3 not-italic">
              <p className="max-w-[16rem] text-white/85">{company.address}</p>
              <p>
                <a href={tel} className="link foot-link text-white/85 hover:text-white">
                  {company.phoneDisplay}
                </a>
              </p>
              <p>
                <a href={`mailto:${company.email}`} className="link foot-link text-white/85 hover:text-white">
                  {company.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        {/* the name, letter by letter, with a light passing over it */}
        <p className="mt-16 flex justify-center text-[min(13.4vw,12.5rem)] leading-[0.95] whitespace-nowrap select-none md:mt-24" aria-hidden="true" data-stagger="flip">
          {company.name.split("").map((ch, i) => (
            <span key={i} className="display shine inline-block" style={{ animationDelay: `${i * 0.12}s` }}>
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </p>

        <div className="small mt-8 flex flex-col gap-4 border-t border-line pt-6 text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {company.name}. Figures on this site are sample data.</p>
          <div className="flex items-center justify-between gap-6">
            <p>Website design demo by Optima Web Design</p>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="group btn btn-glass !h-11 !min-h-0 !w-11 shrink-0 !p-0" aria-label="Back to top">
              <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true">
                <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}