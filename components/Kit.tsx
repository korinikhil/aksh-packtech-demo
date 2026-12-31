import Link from "next/link";
import Shot from "./Shot";
import Tilt from "./Tilt";

// Small building blocks shared by the long pages (/machines, /inside, /industries, /service).

export const Arrow = ({ className = "" }: { className?: string }) => (
  <span className={`btn-ico ${className}`} aria-hidden="true">
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
    </svg>
  </span>
);

export const Tick = () => (
  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_4px_rgba(255,90,31,0.45)]" aria-hidden="true">
    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5">
      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
);

/** The top of a long page: where you are, what the page is about, four numbers, and a render standing on a turntable of light. */
export function PageHero({ crumb, title, intro, facts, art, children }: { crumb: string; title: [string, string]; intro: string; facts: { n?: number; suffix?: string; text?: string; label: string }[]; art: string | [string, string, string]; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-x-clip pt-28 pb-14 md:pt-40 md:pb-20">
      <div className="grid-floor absolute inset-x-[-20%] top-[52%] h-[60%]" aria-hidden="true" />
      <div className="wrap relative grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <nav aria-label="Breadcrumb" className="small text-mute">
            <Link href="/" className="link">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white/85">{crumb}</span>
          </nav>
          <h1 className="hero-head ph-title display mt-6 text-[clamp(2.7rem,6.4vw,6.2rem)]">
            <span className="block">{title[0]}</span>
            <span className="block text-white/45">{title[1]}</span>
          </h1>
          <p className="mt-7 max-w-xl text-[1.08rem] text-soft" data-reveal="up">
            {intro}
          </p>
          {children && <div className="mt-8 flex flex-wrap gap-3" data-reveal="up">{children}</div>}
        </div>
        <Tilt max={14} className="cta-stage ph-stage mx-auto aspect-square w-full max-w-[15rem] sm:max-w-[19rem] lg:max-w-[24rem]">
          <span className="cta-ring r1" aria-hidden="true" />
          <span className="cta-ring r2" aria-hidden="true" />
          <span className="cta-ring r3" aria-hidden="true" />
          {typeof art === "string" ? (
            <div className="pop float-slow absolute inset-x-[6%] top-[2%] bottom-[12%]">
              <Shot art={art} priority sizes="(min-width: 1024px) 380px, 280px" className="absolute inset-0" />
            </div>
          ) : (
            // three packs at three depths: two behind, one in front, each bobbing in its own time
            <>
              <div className="pop-sm bob absolute top-[6%] left-[-2%] w-[46%]" style={{ "--bob": "7s", "--br": "-5deg" } as React.CSSProperties}>
                <div className="relative aspect-square">
                  <Shot art={art[1]} sizes="200px" className="absolute inset-0" />
                </div>
              </div>
              <div className="pop-sm bob absolute top-[2%] right-[-2%] w-[46%]" style={{ "--bob": "8s", "--bd": "-2s", "--br": "5deg" } as React.CSSProperties}>
                <div className="relative aspect-square">
                  <Shot art={art[2]} sizes="200px" className="absolute inset-0" />
                </div>
              </div>
              <div className="pop bob absolute bottom-[12%] left-[22%] w-[56%]" style={{ "--bob": "6s", "--bd": "-1s", "--br": "2deg" } as React.CSSProperties}>
                <div className="relative aspect-square">
                  <Shot art={art[0]} priority sizes="260px" className="absolute inset-0" />
                </div>
              </div>
            </>
          )}
        </Tilt>
      </div>
      <dl className="wrap relative z-10 mt-14 grid grid-cols-2 gap-3 md:mt-20 md:gap-5 lg:grid-cols-4" data-stagger="flip">
        {facts.map((f) => (
          <div key={f.label} className="ind-row rounded-[1.35rem] p-4 md:p-5">
            <dd className="display num text-[clamp(1.5rem,2.6vw,2.4rem)] whitespace-nowrap">
              {f.n !== undefined ? (
                <span data-count={f.n} data-suffix={f.suffix}>
                  {f.n.toLocaleString("en-IN")}
                  {f.suffix}
                </span>
              ) : (
                f.text
              )}
            </dd>
            <dt className="small mt-1.5 text-soft">{f.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** A section heading: two lines on the left, a sentence on the right. */
export function Head({ title, text }: { title: [string, string]; text?: string }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
      <h2 className="display lit t-xl">
        {title[0]} <span className="block opacity-50">{title[1]}</span>
      </h2>
      {text && (
        <p className="max-w-md text-soft lg:justify-self-end" data-reveal="up">
          {text}
        </p>
      )}
    </div>
  );
}

/** A band at the foot of a long page that leads on to the next one. */
export function NextPage({ href, label, title }: { href: string; label: string; title: string }) {
  return (
    <Link href={href} className="group wrap my-20 block md:my-28" data-reveal="up">
      <span className="ind-row flex items-center justify-between gap-6 rounded-[2rem] p-6 md:p-10">
        <span>
          <span className="small block text-mute">{label}</span>
          <span className="display t-xl mt-2 block transition-transform duration-500 ease-out group-hover:translate-x-3">{title}</span>
        </span>
        <span className="btn btn-white !h-14 !min-h-0 !w-14 shrink-0 !p-0" aria-hidden="true">
          <svg viewBox="0 0 16 16" className="h-5 w-5">
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </Link>
  );
}