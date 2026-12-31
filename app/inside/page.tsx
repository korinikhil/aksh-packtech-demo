import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Inside from "@/components/Inside";
import Enquiry from "@/components/Enquiry";
import Tilt from "@/components/Tilt";
import { Arrow, Head, NextPage, PageHero } from "@/components/Kit";
import { Dial, Tabs } from "@/components/Widgets";
import { Footer } from "@/components/Sections";
import { company } from "@/lib/site";
import { buildSteps, dialStations, parts, upkeep } from "@/lib/pages";

export const metadata: Metadata = {
  title: `Inside the machine | ${company.name}`,
  description: "What our packaging machines are made of: the eight stations of a rotary pouch machine, the steel, drives and controls, how each machine is built and tested, and how to look after it.",
};

export default function InsidePage() {
  return (
    <>
      <Nav />
      <main>
        <PageHero
          crumb="Inside the machine"
          title={["What you get", "under the covers."]}
          intro="A packaging machine earns its keep in its fifth year, not its first week. This page shows what ours are made of, how they are built, and what it takes to keep one running."
          art="rotary"
          facts={[
            { n: 8, label: "stations on one turn" },
            { n: 72, suffix: " h", label: "test run before delivery" },
            { n: 99, label: "recipes stored on screen" },
            { text: "SS 304 / 316", label: "wherever food touches" },
          ]}
        >
          <a href="#inside" className="btn btn-white btn-live">
            Open the 3D model <Arrow />
          </a>
          <a href="#stations" className="btn btn-glass">
            Walk the eight stations
          </a>
        </PageHero>

        <Inside />

        {/* the eight stations as a turning ring */}
        <section id="stations" className="scroll-mt-24 overflow-x-clip py-24 md:py-36">
          <div className="wrap">
            <Head title={["Eight stations,", "one turn of the table."]} text="A ready-made pouch goes round the machine once. Each stop does one job. Tap a station, or let the ring turn by itself." />
            <div className="mt-10 md:mt-14">
              <Dial stations={dialStations} />
            </div>
          </div>
        </section>

        {/* what it is made of */}
        <section className="on-light rounded-[2rem] py-20 md:rounded-[3.5rem] md:py-32">
          <div className="wrap">
            <Head title={["Six things decide", "how long it lasts."]} text="You cannot see most of them in a brochure photo. Ask any supplier, including us, to show you each one." />
            <ul className="mt-14 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3" data-stagger="flip">
              {parts.map((p, i) => (
                <li key={p.title} className="flex">
                  <Tilt max={9} className={`tile ${i === 1 ? "tile-accent" : i === 4 ? "tile-navy" : "tile-paper"} flex w-full flex-col rounded-[1.75rem] p-6 md:p-7`}>
                    <span className="pop-sm small num grid h-9 w-9 place-items-center rounded-full bg-navy font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_3px_0_#03061a]">{i + 1}</span>
                    <h3 className="display t-lg pop-sm mt-6">{p.title}</h3>
                    <p className="pop-sm mt-2 font-medium">{p.made}</p>
                    <p className="tile-label small mt-4">{p.why}</p>
                  </Tilt>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* how it is built */}
        <section className="py-24 md:py-36">
          <div className="wrap">
            <Head title={["Built in one factory,", "by one team."]} text="Nothing is bought in as a finished module and badged. From the first cut to the test run it stays under one roof in Ahmedabad." />
            <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6" data-stagger="up">
              {buildSteps.map((b, i) => (
                <li key={b.title} className="flex">
                  <Tilt max={8} className="svc-tile flex w-full flex-col rounded-[1.6rem] p-6">
                    <span className="pop-sm flex items-center justify-between">
                      <span className="svc-when small rounded-full px-3 py-1">Step {i + 1}</span>
                      <span className="svc-num display num text-[2.6rem] leading-none">0{i + 1}</span>
                    </span>
                    <h3 className="display t-md pop-sm mt-7">{b.title}</h3>
                    <p className="small mt-3 text-soft">{b.text}</p>
                  </Tilt>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* upkeep */}
        <section className="on-light rounded-[2rem] py-20 md:rounded-[3.5rem] md:py-32">
          <div className="wrap">
            <Head title={["Looking after it", "takes minutes, not days."]} text="The full checklist comes laminated with the machine. This is the short version, so you know what you are signing up for." />
            <div className="mt-12 md:mt-16">
              <Tabs light items={upkeep} auto={6000} />
            </div>
          </div>
        </section>

        <NextPage href="/industries" label="Next: what it packs" title="Industries" />
        <Enquiry />
      </main>
      <Footer />
    </>
  );
}