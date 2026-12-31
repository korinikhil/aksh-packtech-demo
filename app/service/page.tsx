import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Enquiry from "@/components/Enquiry";
import Service from "@/components/Service";
import Tilt from "@/components/Tilt";
import { Arrow, Head, NextPage, PageHero, Tick } from "@/components/Kit";
import { Tabs } from "@/components/Widgets";
import { Footer } from "@/components/Sections";
import { company, waLink } from "@/lib/site";
import { cities, installPlan, plans, spares, trialSteps } from "@/lib/pages";

export const metadata: Metadata = {
  title: `Service and support | ${company.name}`,
  description: "The free trial step by step, installation and training day by day, service plans, spare parts and where our engineers are based.",
};

export default function ServicePage() {
  const tel = `tel:${company.phoneDisplay.replace(/\s/g, "")}`;
  return (
    <>
      <Nav />
      <main>
        <PageHero
          crumb="Service"
          title={["Service that", "picks up the phone."]}
          intro="A machine that is stopped costs more every hour than its service contract costs in a year. This page says exactly what we do before, during and after delivery."
          art="checkweigher"
          facts={[
            { n: 60, suffix: " min", label: "to an engineer on video" },
            { n: 12, suffix: " months", label: "warranty on every machine" },
            { n: 14, label: "service engineers" },
            { text: "Same day", label: "dispatch of common spares" },
          ]}
        >
          <a href={waLink(`Hello ${company.name}, I need service support.`)} target="_blank" rel="noopener" className="btn btn-white btn-live">
            Message service <Arrow />
          </a>
          <a href={tel} className="btn btn-glass num">
            Call {company.phoneDisplay}
          </a>
        </PageHero>

        <Service part="steps" />

        {/* the free trial */}
        <section className="on-light rounded-[2rem] py-20 md:rounded-[3.5rem] md:py-32">
          <div className="wrap">
            <Head title={["The free trial,", "step by step."]} text="It costs you a courier and nothing else. Most trials take four working days from the parcel arriving." />
            <ol className="mt-14 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-5" data-stagger="flip">
              {trialSteps.map((t, i) => (
                <li key={t.title} className="flex">
                  <Tilt max={9} className={`tile ${i === trialSteps.length - 1 ? "tile-accent" : "tile-paper"} flex w-full flex-col rounded-[1.6rem] p-5 md:p-6`}>
                    <span className="pop-sm small num grid h-9 w-9 place-items-center rounded-full bg-navy font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_3px_0_#03061a]">{i + 1}</span>
                    <h3 className="display t-md pop-sm mt-6">{t.title}</h3>
                    <p className="tile-label small mt-3">{t.text}</p>
                    <p className="small mt-auto pt-6 font-medium">
                      <span className="block text-[0.72rem] font-normal opacity-60">You get</span>
                      {t.get}
                    </p>
                  </Tilt>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* installation */}
        <section className="py-24 md:py-36">
          <div className="wrap">
            <Head title={["Installed in three days,", "by the people who built it."]} text="No sub-contractors. The same two engineers who assembled your machine travel with it." />
            <div className="mt-12 md:mt-16">
              <Tabs items={installPlan} auto={6000} />
            </div>
          </div>
        </section>

        {/* plans */}
        <section className="on-light rounded-[2rem] py-20 md:rounded-[3.5rem] md:py-32">
          <div className="wrap">
            <Head title={["Three levels of cover.", "Pick one after a year."]} text="The first twelve months are included. After that, choose by how many shifts you run. Prices depend on the machine: ask and we send them the same day." />
            <ul className="mt-14 grid gap-x-6 gap-y-8 lg:grid-cols-3" data-stagger="flip">
              {plans.map((p) => (
                <li key={p.name} className="flex">
                  <Tilt max={7} className={`tile ${p.best ? "tile-navy tile-on lg:-translate-y-3" : "tile-paper"} flex w-full flex-col rounded-[1.9rem] p-6 md:p-8`}>
                    <p className="pop-sm flex items-center justify-between gap-3">
                      <span className="small opacity-70">{p.when}</span>
                      {p.best && <span className="small rounded-full bg-accent px-3 py-1 font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_3px_0_#b23a0e]">Most chosen</span>}
                    </p>
                    <h3 className="display t-xl pop-sm mt-5">{p.name}</h3>
                    <p className="tile-label small mt-2">{p.text}</p>
                    <ul className="mt-7 grid gap-3">
                      {p.has.map((h) => (
                        <li key={h} className="flex gap-3">
                          <Tick />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <a href={waLink(`Hello ${company.name}, please send details of the ${p.name} service plan.`)} target="_blank" rel="noopener" className={`btn pop-sm mt-auto self-start ${p.best ? "btn-white" : "btn-navy"}`} style={{ marginTop: "2rem" }}>
                      Ask about {p.name} <Arrow className={p.best ? "" : "!bg-white/15"} />
                    </a>
                  </Tilt>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* spares and reach */}
        <section className="py-24 md:py-36">
          <div className="wrap">
            <Head title={["Spares on the shelf,", "engineers near you."]} text="The parts that wear are kept in stock in Ahmedabad and leave by courier the day you ask, if you call before 3 pm." />
            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              <div className="show-plate glass rounded-[2rem] p-6 md:p-9" data-reveal="left">
                <h3 className="display t-lg">Always in stock</h3>
                <ul className="mt-6 flex flex-wrap gap-2.5" data-stagger="up">
                  {spares.map((s) => (
                    <li key={s} className="show-tab small rounded-full px-4 py-2.5 !text-white/90">
                      {s}
                    </li>
                  ))}
                </ul>
                <dl className="num mt-8 grid grid-cols-3 gap-3">
                  {[
                    [1800, "+", "parts kept in stock"],
                    [98, " %", "sent the same day"],
                    [10, " yrs", "parts support promised"],
                  ].map(([n, suffix, label]) => (
                    <div key={label} className="show-fact rounded-2xl px-3.5 py-4">
                      <dd className="display text-[clamp(1.4rem,2.4vw,2.1rem)] whitespace-nowrap">
                        <span data-count={n} data-suffix={suffix}>
                          {Number(n).toLocaleString("en-IN")}
                          {suffix}
                        </span>
                      </dd>
                      <dt className="small mt-1 text-soft">{label}</dt>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="show-plate glass rounded-[2rem] p-6 md:p-9" data-reveal="right">
                <h3 className="display t-lg">Where our engineers are based</h3>
                <p className="small mt-3 max-w-md text-soft">Twelve cities. Anywhere else in India is one flight or one overnight train away.</p>
                <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3" data-stagger="up">
                  {cities.map((c, i) => (
                    <li key={c} className="show-fact small flex items-center gap-2.5 rounded-2xl px-3.5 py-3 font-medium">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${i === 0 ? "pulse bg-accent" : "bg-[#3ddc84]"}`} aria-hidden="true" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <Service part="faq" />

        <NextPage href="/machines" label="Back to the start" title="See the machines" />
        <Enquiry />
      </main>
      <Footer />
    </>
  );
}