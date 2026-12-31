import { company } from "@/lib/site";
import Machine3D from "./Machine3D";
import Tilt from "./Tilt";

// A cream sheet under the hero: one plain promise, a live 3D weigher on a navy stage,
// and four raised tiles whose numbers count up. Each tile carries a small moving drawing of its own fact.
const figures: { n: number; from?: number; suffix?: string; plain?: boolean; label: string; tone: string; art: "dots" | "globe" | "clock" | "years" }[] = [
  { n: 2400, suffix: "+", label: "machines running in plants today", tone: "tile-accent", art: "dots" },
  { n: 18, label: "countries we ship and service", tone: "tile-paper", art: "globe" },
  { n: 60, suffix: " min", label: "to get a service engineer on a call", tone: "tile-paper", art: "clock" },
  { n: company.since, from: 1990, plain: true, label: "the year we started, on the same floor", tone: "tile-navy", art: "years" },
];

const checks = ["Trial with your own product", "Installed by the people who built it", "Spares sent the same day"];

function Art({ kind }: { kind: "dots" | "globe" | "clock" | "years" }) {
  if (kind === "dots")
    // machines running: lamps that blink in a wave
    return (
      <span className="tile-dots" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${((i % 4) + Math.floor(i / 4)) * 0.16}s` }} />
        ))}
      </span>
    );
  if (kind === "globe")
    // countries: a wire globe that turns
    return (
      <svg viewBox="0 0 48 48" className="tile-globe" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <circle cx="24" cy="24" r="21" />
        <path d="M3 24h42M6.5 13h35M6.5 35h35" opacity="0.5" />
        <ellipse cx="24" cy="24" rx="21" ry="21" className="m1" />
        <ellipse cx="24" cy="24" rx="21" ry="21" className="m2" />
        <ellipse cx="24" cy="24" rx="21" ry="21" className="m3" />
      </svg>
    );
  if (kind === "clock")
    // the hour: a dial that fills while the hand goes round
    return (
      <svg viewBox="0 0 48 48" className="tile-clock" fill="none" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
        <circle cx="24" cy="24" r="20" stroke="currentColor" opacity="0.14" />
        <circle cx="24" cy="24" r="20" stroke="var(--accent)" pathLength="100" className="ring" transform="rotate(-90 24 24)" />
        <path d="M24 24V11" stroke="currentColor" strokeWidth="2.4" className="hand" />
        <circle cx="24" cy="24" r="2.4" fill="currentColor" />
      </svg>
    );
  // the years since: a marker that travels from the first year to this one
  return (
    <span className="tile-years" aria-hidden="true">
      <i />
    </span>
  );
}

export default function Statement() {
  return (
    <section className="on-light relative z-10 rounded-t-[2rem] pt-20 pb-20 md:rounded-t-[3.5rem] md:pt-32 md:pb-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <h2 className="display lit text-[clamp(2.3rem,5.4vw,5.25rem)]">
            We build the line <span className="block text-accent [-webkit-text-fill-color:currentColor]">around your product.</span>
          </h2>
          <div>
            <p className="max-w-md text-[1.05rem] text-soft" data-reveal="up">
              Every machine is tested on our floor with your own product. You see the real speed and weight accuracy on video before you pay a rupee.
            </p>
            <ul className="mt-6 flex flex-col items-start gap-2.5" data-stagger="left">
              {checks.map((c) => (
                <li key={c} className="chip-3d flex items-center gap-3 rounded-full py-2 pr-5 pl-2 font-medium">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_3px_6px_rgba(255,90,31,0.45)]" aria-hidden="true">
                    <svg viewBox="0 0 12 12" className="tick h-3 w-3">
                      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
                    </svg>
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-5 md:mt-20 md:gap-6 lg:grid-cols-[1.15fr_1fr]">
          {/* the machine on its stage: a live model you can turn, not a picture */}
          <div className="stage slab relative min-h-[24rem] rounded-[1.75rem] md:min-h-[29rem] md:rounded-[2.25rem]" data-reveal="zoom">
            <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,rgba(126,166,255,0.24),transparent)]" aria-hidden="true" />
              <div className="grid-floor absolute inset-x-[-30%] top-[70%] h-[60%]" aria-hidden="true" />
              <Machine3D kind="weigher" poster="/renders/weigher.webp" label="AP-W14 multihead weigher" className="absolute inset-0" />
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:gap-x-5 md:gap-y-6" data-stagger="flip">
            {figures.map((f) => (
              <li key={f.label} className="flex">
                <Tilt max={11} className={`tile ${f.tone} flex w-full flex-col justify-between rounded-[1.5rem] p-5 md:rounded-[2rem] md:p-7`}>
                  <div className="pop-sm flex items-start justify-between gap-2">
                    <p className="display num text-[clamp(1.8rem,3.3vw,3.4rem)] whitespace-nowrap">
                      <span data-count={f.n} data-from={f.from} data-suffix={f.suffix} data-plain={f.plain ? "" : undefined}>
                        {f.plain ? f.n : f.n.toLocaleString("en-IN")}
                        {f.suffix}
                      </span>
                    </p>
                    <span className="pop mt-1 shrink-0 max-[420px]:hidden">
                      <Art kind={f.art} />
                    </span>
                  </div>
                  <p className="tile-label small mt-8 md:mt-12">{f.label}</p>
                </Tilt>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}