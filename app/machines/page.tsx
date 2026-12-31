import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Range from "@/components/Range";
import Enquiry from "@/components/Enquiry";
import Shot from "@/components/Shot";
import Tilt from "@/components/Tilt";
import { Arrow, Head, NextPage, PageHero, Tick } from "@/components/Kit";
import { Finder } from "@/components/Widgets";
import { Footer, Line, SpecTable } from "@/components/Sections";
import { company, machines, waLink } from "@/lib/site";
import { chooseGuide } from "@/lib/pages";

export const metadata: Metadata = {
  title: `Machines | ${company.name}`,
  description: "All six packaging machines in detail: form fill seal, multihead weigher, rotary pouch, liquid filling, case packer and checkweigher, with speeds, pack sizes and options.",
};

export default function MachinesPage() {
  return (
    <>
      <Nav />
      <main>
        <PageHero
          crumb="Machines"
          title={["Every machine", "we build."]}
          intro="Six machines that work alone or join into one line. This page has each of them in detail: what it does, how fast, what it packs, and what you can add later."
          art="vffs"
          facts={[
            { n: 6, label: "machines in the range" },
            { n: 150, suffix: " a min", label: "fastest, on the checkweigher" },
            { text: "10 g to 25 kg", label: "pack sizes covered" },
            { n: 20, suffix: " min", label: "to change pack size" },
          ]}
        >
          <a href="#finder" className="btn btn-white btn-live">
            Help me choose <Arrow />
          </a>
          <a href="#all" className="btn btn-glass">
            See all six in detail
          </a>
        </PageHero>

        <Range />

        {/* two questions, one answer */}
        <section id="finder" className="on-light scroll-mt-24 rounded-[2rem] py-20 md:rounded-[3.5rem] md:py-32">
          <div className="wrap">
            <Head title={["Not sure which one?", "Answer two questions."]} text="Most buyers do not start with a machine in mind. They start with a product and a pack. Tell us those two things." />
            <div className="mt-12 md:mt-16">
              <Finder />
            </div>
          </div>
        </section>

        {/* each machine in full */}
        <section id="all" className="scroll-mt-24 py-24 md:py-36">
          <div className="wrap">
            <Head title={["The range,", "one machine at a time."]} text="Speeds are the top speed with a free-flowing product. Your own figure is confirmed on a trial before you order." />
            <div className="mt-14 grid gap-8 md:mt-20 md:gap-12">
              {machines.map((m, i) => (
                <article key={m.slug} className="show-plate glass grid gap-8 rounded-[2rem] p-5 md:rounded-[2.5rem] md:p-9 lg:grid-cols-2 lg:items-center lg:gap-14" data-reveal={i % 2 ? "right" : "left"}>
                  <Tilt max={9} className={`stage aspect-[5/4] rounded-[1.5rem] md:rounded-[2rem] ${i % 2 ? "lg:order-2" : ""}`}>
                    <p className="show-sign display num pointer-events-none absolute inset-x-0 top-[6%] text-center text-[clamp(3rem,9vw,7rem)] leading-none whitespace-nowrap" aria-hidden="true">
                      {m.model}
                    </p>
                    <div className="grid-floor absolute inset-x-0 top-[70%] h-[30%] overflow-hidden rounded-b-[inherit]" aria-hidden="true" />
                    <Shot art={m.art} reflect alt={`${m.name}, model ${m.model}`} sizes="(min-width: 1024px) 560px, 90vw" className="pop absolute inset-x-[12%] top-[8%] bottom-[12%]" />
                    <span className="pop-sm small num glass absolute top-4 left-4 rounded-full px-3 py-1 font-medium">
                      {i + 1} of {machines.length}
                    </span>
                  </Tilt>
                  <div>
                    <p className="small num text-accent">{m.model}</p>
                    <h3 className="display t-lg mt-2">{m.name}</h3>
                    <p className="mt-3 max-w-lg text-soft">{m.line}</p>
                    <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {[
                        ["Speed", m.speed.replace("Up to ", "")],
                        ["Pack size", m.range],
                        ["Power", m.power],
                        ["Floor space", m.footprint],
                      ].map(([k, v]) => (
                        <div key={k} className="show-fact rounded-2xl px-3.5 py-3">
                          <dt className="text-[0.72rem] text-mute">{k}</dt>
                          <dd className="num mt-1 text-[0.92rem] leading-snug font-medium">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-7 grid gap-6 sm:grid-cols-2">
                      <div>
                        <h4 className="small text-mute">What it packs</h4>
                        <ul className="small mt-3 grid gap-2">
                          {m.packs.map((p) => (
                            <li key={p} className="flex gap-2.5">
                              <Tick />
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="small text-mute">Add when you need it</h4>
                        <ul className="small mt-3 grid gap-2 text-soft">
                          {m.options.map((o) => (
                            <li key={o} className="flex gap-2.5">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                              {o}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Link href={`/machines/${m.slug}`} className="btn btn-white">
                        Open it in 3D <Arrow />
                      </Link>
                      <a href={waLink(`Hello ${company.name}, please send a quote for the ${m.name} (${m.model}).`)} target="_blank" rel="noopener" className="btn btn-glass">
                        Ask for a price
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <Line />
        <SpecTable />

        {/* how to choose */}
        <section className="py-24 md:py-36">
          <div className="wrap">
            <Head title={["Four things to settle", "before you choose."]} text="Buyers who get these right the first time rarely need a second machine to fix the first." />
            <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6" data-stagger="flip">
              {chooseGuide.map((g, i) => (
                <li key={g.title} className="flex">
                  <Tilt max={8} className="svc-tile flex w-full flex-col rounded-[1.6rem] p-6">
                    <span className="svc-num display num pop-sm block text-[3.4rem] leading-none !text-left">0{i + 1}</span>
                    <h3 className="display t-md pop-sm mt-6">{g.title}</h3>
                    <p className="small mt-3 text-soft">{g.text}</p>
                  </Tilt>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <NextPage href="/inside" label="Next: what they are made of" title="Inside the machine" />
        <Enquiry />
      </main>
      <Footer />
    </>
  );
}