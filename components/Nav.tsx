"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { company, waLink } from "@/lib/site";
import { LOGO_BOX, LOGO_PATH } from "@/lib/logo";

const links = [
  { label: "Machines", href: "/machines", id: "machines" },
  { label: "Inside the machine", href: "/inside", id: "inside" },
  { label: "Industries", href: "/industries", id: "industries" },
  { label: "Service", href: "/service", id: "service" },
];

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${company.name} home`}>
      <svg viewBox={`0 0 ${LOGO_BOX} ${LOGO_BOX}`} className="logo-mark h-8 w-8" aria-hidden="true">
        <path d={LOGO_PATH} fill="currentColor" fillRule="evenodd" />
      </svg>
      <span className="text-[1rem] font-medium tracking-[-0.03em] whitespace-nowrap sm:text-[1.08rem]">{company.name}</span>
    </Link>
  );
}

const WhatsApp = () => (
  <svg viewBox="0 0 24 24" className="h-[1.1rem] w-[1.1rem]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20l1.4-4.2A8 8 0 1 1 8.6 19L4 20Z" />
    <path d="M9.5 9.5c0 2.5 2 4.5 4.5 4.5" />
  </svg>
);
const Phone = () => (
  <svg viewBox="0 0 24 24" className="h-[1.05rem] w-[1.05rem]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
);

// The bar is a thick slab that floats over the page. It leans toward the mouse, folds away when you scroll down
// and drops back when you scroll up. A raised puck glides to the link you point at and rests on the section you are in.
// Over a cream section the slab turns light so it never fights the page behind it. On a phone it opens a full-screen menu,
// and a call / WhatsApp bar stays at the bottom of the screen once you pass the hero.
export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [dock, setDock] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [spied, setActive] = useState("");
  // on one of the four pages that page is the chosen link; on the home page it is the section being read
  const active = links.find((l) => path === l.href || path.startsWith(`${l.href}/`))?.id ?? (path === "/" ? spied : "");
  const [light, setLight] = useState(false);
  const [hover, setHover] = useState("");
  const [puck, setPuck] = useState({ x: 0, w: 0, on: false });
  const bar = useRef<HTMLDivElement>(null);
  const linkEls = useRef<Record<string, HTMLAnchorElement | null>>({});
  const quote = waLink(`Hello ${company.name}, I need a quote for a packaging machine.`);
  const tel = `tel:${company.phoneDisplay.replace(/\s/g, "")}`;

  useEffect(() => {
    let last = window.scrollY;
    const sheets = Array.from(document.querySelectorAll<HTMLElement>(".on-light"));
    setOpen(false);
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setDock(y > window.innerHeight * 0.7);
      // which kind of section is behind the bar right now
      setLight(sheets.some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= 46 && r.bottom >= 46;
      }));
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const spy = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) spy.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      spy.disconnect();
    };
  }, [path]);

  // the puck sits under the link being pointed at, or else under the section being read
  useEffect(() => {
    const place = () => {
      const el = linkEls.current[hover || active];
      setPuck((p) => (el ? { x: el.offsetLeft, w: el.offsetWidth, on: true } : { ...p, on: false }));
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [hover, active]);

  // lean toward the mouse, with a soft light that follows it
  const lean = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !bar.current) return;
    const r = bar.current.getBoundingClientRect();
    bar.current.style.setProperty("--tx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    bar.current.style.setProperty("--ty", String(((e.clientY - r.top) / r.height - 0.5) * 2));
    bar.current.style.setProperty("--gx", `${e.clientX - r.left}px`);
  };
  const rest = () => {
    bar.current?.style.setProperty("--tx", "0");
    bar.current?.style.setProperty("--ty", "0");
  };

  // lock the page behind the open menu, and close it with Escape
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className={`nav fixed inset-x-0 top-3 z-50 px-3 ${hidden && !open ? "nav-hidden" : ""} ${solid ? "nav-solid" : ""} ${light && !open ? "nav-light" : ""}`}>
        <div ref={bar} onPointerMove={lean} onPointerLeave={rest} className="nav-bar mx-auto flex h-14 items-center justify-between gap-4 rounded-full pr-2 pl-4 sm:pl-5">
          <span className="nav-glare" aria-hidden="true" />
          <Logo />

          <nav aria-label="Main" className="small relative hidden items-center lg:flex" onPointerLeave={() => setHover("")}>
            <span className="nav-puck" style={{ transform: `translateX(${puck.x}px)`, width: puck.w, opacity: puck.on ? 1 : 0 }} aria-hidden="true" />
            {links.map((l) => (
              <Link
                key={l.id}
                href={l.href}
                ref={(n) => {
                  linkEls.current[l.id] = n;
                }}
                onPointerEnter={() => setHover(l.id)}
                onFocus={() => setHover(l.id)}
                onBlur={() => setHover("")}
                aria-current={active === l.id ? "true" : undefined}
                className={`nav-link ${(hover || active) === l.id ? "is-on" : ""}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a href={tel} className="small num hidden items-center gap-2 px-3 opacity-75 transition-opacity hover:opacity-100 xl:flex">
              <span className="pulse h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {company.phoneDisplay}
            </a>
            <a href={quote} target="_blank" rel="noopener" aria-label="Get a quote" className="btn btn-white btn-live !min-h-9 !px-3.5 text-[0.85rem] sm:!min-h-10 sm:!px-4 sm:text-[0.94rem]">
              <span className="sm:hidden">Quote</span>
              <span className="max-sm:hidden">Get a quote</span>
            </a>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="phone-menu" aria-label={open ? "Close menu" : "Open menu"} className="nav-burger relative grid h-10 w-10 place-items-center rounded-full lg:hidden">
              <span className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-out ${open ? "rotate-45" : "-translate-y-[3.5px]"}`} />
              <span className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-out ${open ? "-rotate-45" : "translate-y-[3.5px]"}`} />
            </button>
          </div>
        </div>
      </header>

      {/* full-screen phone menu: opens as a circle from the menu button */}
      <div id="phone-menu" className={`menu fixed inset-0 z-40 flex flex-col bg-[#08090b] px-6 pt-28 pb-8 lg:hidden ${open ? "open" : ""}`} aria-hidden={!open} data-lenis-prevent>
        <div className="absolute -top-20 -left-20 h-80 w-80 rounded-full bg-accent/20 blur-[90px]" aria-hidden="true" />
        <div className="absolute right-[-6rem] bottom-10 h-80 w-80 rounded-full bg-cool/15 blur-[90px]" aria-hidden="true" />
        <nav aria-label="Phone" className="relative flex flex-col gap-3 [perspective:900px]">
          {links.map((l, i) => (
            <Link key={l.id} href={l.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="menu-item menu-row display flex items-baseline justify-between rounded-2xl px-5 py-4 text-[1.9rem]" style={{ "--i": i } as React.CSSProperties}>
              {l.label}
              <span className="small num text-mute">0{i + 1}</span>
            </Link>
          ))}
        </nav>
        <div className="menu-item relative mt-auto" style={{ "--i": 5 } as React.CSSProperties}>
          <p className="small text-mute">Talk to sales, 9 am to 7 pm, Monday to Saturday</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a href={tel} tabIndex={open ? 0 : -1} className="btn btn-glass">
              <Phone /> Call
            </a>
            <a href={quote} target="_blank" rel="noopener" tabIndex={open ? 0 : -1} className="btn btn-white">
              <WhatsApp /> WhatsApp
            </a>
          </div>
          <p className="small num mt-5 text-soft">{company.address}</p>
        </div>
      </div>

      {/* phone: call and WhatsApp stay within thumb reach */}
      <div className={`dock fixed inset-x-3 bottom-3 z-30 lg:hidden ${dock && !open ? "show" : ""}`}>
        <div className="glass grid grid-cols-[1fr_1.6fr] gap-2 rounded-full p-1.5">
          <a href={tel} className="btn btn-glass !min-h-11">
            <Phone /> Call
          </a>
          <a href={quote} target="_blank" rel="noopener" className="btn btn-white !min-h-11">
            <WhatsApp /> Get a quote
          </a>
        </div>
      </div>
    </>
  );
}