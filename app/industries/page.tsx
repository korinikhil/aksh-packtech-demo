import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Enquiry from "@/components/Enquiry";
import Shot from "@/components/Shot";
import Tilt from "@/components/Tilt";
import { Arrow, Head, NextPage, PageHero, Tick } from "@/components/Kit";
import { Tabs } from "@/components/Widgets";
import { Footer, Industries } from "@/components/Sections";
import { company, machines } from "@/lib/site";
import { industryDetail, packFormats, plantSizes, productForms } from "@/lib/pages";

export const metadata: Metadata = {
  title: `Industries | ${company.name}`,
  description: "How we pack namkeen, spices, tea and coffee, edible oil and ghee, detergent and dry fruits: the problem in each industry, the machines that solve it, and the speeds to expect.",
};

const find = (slug: string) => machines.find((m) => m.slug === slug)!;

export default function IndustriesPage() {
  return (
    <>
      <Nav />
      <main>
        <PageHero
          crumb="Industries"
          title={["Built around", "what you pack."]}
          intro="Chips break, masala flies, oil drips and ghee sets. Every product gives a packing machine a different problem. This page shows how we solve each one."
          art={["p-pillow", "p-jar", "p-bag"]}
          facts={[
            { n: 6, label: "industries we know well" },
            { n: 2400, suffix: "+", label: "machines running today" },
            { n: 7, label: "pack styles" },
            { n: 18, label: "countries shipped to" },
          ]}
        >
          <a href="#industries" className="btn btn-white btn-live">
            Pick your product <Arrow />
          </a>
          <a href="#detail" className="btn btn-glass">
            Read each industry
          </a>
        </PageHero>

        <Industries />

        {/* each industry in depth */}
        <section id="detail" className="on-light scroll-mt-24 rounded-[2rem] py-20 md:rounded-[3.5rem] md:py-32">
          <div className="wrap">
            <Head title={["Six industries,", "six different problems."]} text="For each one: what makes it hard, what we do about it, and the line most plants end up with." />
            <div className="mt-14 grid gap-8 md:mt-20 md:gap-10">
              {industryDetail.map((d, i) => (
                <article key={d.name} className="tile tile-paper grid gap-7 rounded-[2rem] p-5 md:rounded-[2.5rem] md:p-9 lg:grid-cols-[0.8fr_1.4fr] lg:gap-12" data-reveal={i % 2 ? "right" : "left"}>
                  <Tilt max={12} className="stage slab aspect-square w-full self-start rounded-[1.5rem] md:rounded-[2rem]">
                    <p className="show-sign display num pointer-events-none absolute top-[5%] right-[7%] text-[clamp(4rem,9vw,7rem)] leading-none" aria-hidden="true">
                      0{i + 1}
                    </p>
                    <span className="absolute inset-x-[18%] bottom-[10%] h-[14%] rounded-[50%] border border-dashed border-white/30 bg-[radial-gradient(closest-side,rgba(255,90,31,0.3),transparent)]" aria-hidden="true" />
                    <Shot art={d.art} sizes="(min-width: 1024px) 380px, 80vw" className="pop float-slow absolute inset-[16%]" />
                  </Tilt>
                  <div>
                    <h3 className="display t-xl">{d.name}</h3>
                    <p className="mt-4 max-w-2xl text-soft">{d.problem}</p>
                    <ul className="mt-6 grid gap-2.5">
                      {d.answers.map((a) => (
                        <li key={a} className="chip-3d flex items-start gap-3 rounded-2xl px-4 py-3 font-medium">
                          <Tick />
                          {a}
                        </li>
                      ))}
                    </ul>
                    <dl className="num mt-6 grid grid-cols-3 gap-2.5">
                      {d.facts.map(([k, v]) => (
                        <div key={k} className="rounded-2xl bg-navy px-3.5 py-3 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_0_#03061a]">
                          <dt className="text-[0.72rem] text-white/60">{k}</dt>
                          <dd className="mt-1 text-[0.92rem] leading-snug font-medium">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="small mt-7 text-mute">The usual line</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {d.line.map((slug, k) => (
                        <span key={slug} className="flex items-center gap-2">
                          {k > 0 && <span className="text-accent" aria-hidden="true">→</span>}
                          <Link href={`/machines/${slug}`} className="line-key small rounded-full px-4 py-2.5 font-medium">
                            {find(slug).name.replace(" machine", "")}
                          </Link>
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* by the form of the product */}
        <section className="py-24 md:py-36">
          <div className="wrap">
            <Head title={["Not on the list?", "Start from how it flows."]} text="Whatever the industry, the filler is chosen by how the product behaves when you pour it." />
            <div className="mt-12 md:mt-16">
              <Tabs items={productForms} auto={6000} />
            </div>
          </div>
        </section>

        {/* pack styles */}
        <section className="on-light rounded-[2rem] py-20 md:rounded-[3.5rem] md:py-32">
          <div className="wrap">
            <Head title={["Seven packs", "we fill every day."]} text="If your pack is not here, send us one. We have probably run something close to it." />
            <ul className="mt-14 grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-5 lg:grid-cols-4" data-stagger="flip">
              {packFormats.map((p) => (
                <li key={p.name} className="flex">
                  <Tilt max={12} className="tile tile-paper flex w-full flex-col rounded-[1.5rem] p-3 md:rounded-[1.75rem] md:p-4">
                    <div className="stage relative aspect-square rounded-[1.1rem] [transform-style:preserve-3d] md:rounded-[1.3rem]">
                      <Shot art={p.art} sizes="(min-width: 1024px) 260px, 45vw" className="pop absolute inset-[14%]" />
                    </div>
                    <h3 className="display t-md pop-sm mt-4 px-1">{p.name}</h3>
                    <p className="small num mt-1 px-1 font-medium text-accent">{p.size}</p>
                    <p className="tile-label small mt-2 px-1 max-sm:hidden">{p.note}</p>
                    <Link href={`/machines/${p.by}`} className="link small mt-3 mb-1 self-start px-1 font-medium">
                      {find(p.by).model}
                    </Link>
                  </Tilt>
                </li>
              ))}
              <li className="flex">
                <div className="tile tile-accent flex w-full flex-col justify-between rounded-[1.5rem] p-5 md:rounded-[1.75rem] md:p-6">
                  <h3 className="display t-md">A pack of your own?</h3>
                  <Link href="#quote" className="btn btn-navy mt-6 self-start">
                    Send it to us <Arrow className="!bg-white/15" />
                  </Link>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* plant sizes */}
        <section className="py-24 md:py-36">
          <div className="wrap">
            <Head title={["Three plants", "we build most often."]} text="Figures are for a 200 g pouch on an eight-hour shift. Yours will differ: we work it out with you." />
            <ol className="mt-14 grid gap-6 lg:grid-cols-3" data-stagger="flip">
              {plantSizes.map((p, i) => (
                <li key={p.name} className={`svc-step flex ${i === 1 ? "is-on" : ""}`}>
                  <Tilt max={8} className="svc-tile flex w-full flex-col rounded-[1.75rem] p-6 md:p-7">
                    <span className="svc-when small pop-sm self-start rounded-full px-3 py-1">{p.who}</span>
                    <h3 className="display t-lg pop-sm mt-6">{p.name}</h3>
                    <p className="small mt-3 text-soft">{p.text}</p>
                    <dl className="num mt-6 grid grid-cols-3 gap-2">
                      {p.facts.map(([k, v]) => (
                        <div key={k} className="show-fact rounded-xl px-3 py-2.5">
                          <dt className="text-[0.7rem] text-mute">{k}</dt>
                          <dd className="mt-0.5 text-[0.85rem] leading-snug font-medium">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <ul className="small mt-6 grid gap-2">
                      {p.machines.map((slug) => (
                        <li key={slug} className="flex gap-2.5">
                          <Tick />
                          <Link href={`/machines/${slug}`} className="link">
                            {find(slug).name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Tilt>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <NextPage href="/service" label="Next: after you buy" title="Service and support" />
        <Enquiry />
      </main>
      <Footer />
    </>
  );
}