import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Enquiry from "@/components/Enquiry";
import Shot from "@/components/Shot";
import Machine3D from "@/components/Machine3D";
import { Footer } from "@/components/Sections";
import { company, machines, waLink } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return machines.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const m = machines.find((x) => x.slug === slug);
  if (!m) return {};
  return { title: `${m.name} ${m.model} | ${company.name}`, description: `${m.line} ${m.speed}, ${m.range}.` };
}

export default async function MachinePage({ params }: Props) {
  const { slug } = await params;
  const index = machines.findIndex((x) => x.slug === slug);
  if (index === -1) notFound();
  const m = machines[index];
  const next = machines[(index + 1) % machines.length];
  const quote = waLink(`Hello ${company.name}, please send a quote for the ${m.name} (${m.model}).`);

  return (
    <>
      <Nav />
      <main>
        <section className="wrap grid gap-10 pt-28 pb-16 md:pt-40 lg:grid-cols-[1fr_1.1fr] lg:items-stretch lg:gap-14 lg:pb-28">
          <div className="flex flex-col">
            <nav aria-label="Breadcrumb" className="small text-mute">
              <Link href="/#machines" className="link">
                Machines
              </Link>
              <span className="mx-2">/</span>
              <span className="num">{m.model}</span>
            </nav>
            <h1 className="display lit mt-6 text-[clamp(2.5rem,5vw,4.75rem)]">{m.name}</h1>
            <p className="mt-6 max-w-md text-[1.1rem] text-soft">{m.line}</p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <a href={quote} target="_blank" rel="noopener" className="btn btn-white">
                Get a quote on WhatsApp
              </a>
              <a href="#specs" className="btn btn-glass">
                Read the specifications
              </a>
            </div>
            <dl className="num mt-14 grid grid-cols-2 gap-x-8 border-t border-line lg:mt-auto">
              {[
                ["Speed", m.speed.replace("Up to ", "")],
                ["Pack size", m.range],
                ["Power", m.power],
                ["Floor space", m.footprint],
              ].map(([k, v]) => (
                <div key={k} className="border-b border-line py-4">
                  <dt className="small text-mute">{k}</dt>
                  <dd className="t-md display mt-1">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="stage relative aspect-[4/4.6] overflow-hidden rounded-[2rem] sm:aspect-square lg:aspect-auto lg:h-full lg:min-h-[38rem]">
            <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(closest-side,rgba(126,166,255,0.2),transparent)]" aria-hidden="true" />
            <div className="grid-floor absolute inset-x-[-30%] top-[72%] h-[60%]" aria-hidden="true" />
            <Machine3D kind={m.art} poster={`/renders/${m.art}.webp`} label={`${m.name}, model ${m.model}`} className="absolute inset-0" />
            <span className="small num glass pointer-events-none absolute top-5 left-5 rounded-full px-3 py-1 font-medium">{m.model}</span>
          </div>
        </section>

        <section id="specs" className="wrap scroll-mt-24 pb-24 md:pb-36">
          <div className="glass grid gap-14 rounded-[2rem] p-6 md:p-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
            <div>
              <h2 className="display t-lg">Specifications</h2>
              <table className="num mt-8 w-full text-left">
                <tbody>
                  {m.specs.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row" className="w-2/5 border-t border-line py-4 pr-4 align-top font-normal text-mute">
                        {k}
                      </th>
                      <td className="border-t border-line py-4">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="small mt-5 border-t border-line pt-5 text-mute">Figures depend on the product and film. We confirm them on a trial with your own product.</p>
            </div>
            <div className="space-y-14">
              <div>
                <h2 className="display t-md">What it packs</h2>
                <ul className="small mt-5 flex flex-wrap gap-2">
                  {m.packs.map((p) => (
                    <li key={p} className="rounded-full bg-white/10 px-4 py-2">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="display t-md">Add when you need it</h2>
                <ul className="mt-5">
                  {m.options.map((o) => (
                    <li key={o} className="flex items-center gap-3 border-t border-line py-3.5 last:border-b">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <Link href={`/machines/${next.slug}`} className="group wrap mb-24 flex items-center justify-between gap-6 border-y border-line py-8 md:mb-36">
          <div>
            <p className="small text-mute">Next machine</p>
            <p className="display t-xl mt-2 transition-transform duration-500 ease-out group-hover:translate-x-3">{next.name}</p>
          </div>
          <div className="stage relative hidden h-32 w-32 shrink-0 rounded-[1.5rem] transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-3 sm:block">
            <Shot art={next.art} sizes="128px" className="absolute inset-3" />
          </div>
        </Link>

        <Enquiry machine={`${m.name} (${m.model})`} />
      </main>
      <Footer />
    </>
  );
}