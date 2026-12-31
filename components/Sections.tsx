import Link from "next/link";
import { machines } from "@/lib/site";

export { default as Industries } from "./Industries";

export { default as Line } from "./Line";

export function SpecTable() {
  return (
    <section className="on-light rounded-b-[2rem] pb-20 md:rounded-b-[3.5rem] md:pb-32">
      <div className="wrap">
      <div className="glass rounded-[2rem] p-6 md:p-12" data-reveal="zoom">
        <h2 className="display t-lg">The whole range on one sheet</h2>
        {/* phone: one card a machine, because a six-column table does not fit */}
        <ul className="mt-7 grid gap-3 md:hidden">
          {machines.map((m) => (
            <li key={m.slug} className="chip-3d rounded-2xl p-4">
              <p className="flex items-baseline justify-between gap-3">
                <Link href={`/machines/${m.slug}`} className="link font-medium">
                  {m.name}
                </Link>
                <span className="small num shrink-0 text-accent">{m.model}</span>
              </p>
              <dl className="num mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                {[
                  ["Speed", m.speed.replace("Up to ", "")],
                  ["Pack size", m.range],
                  ["Power", m.power],
                  ["Floor space", m.footprint],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[0.72rem] text-mute">{k}</dt>
                    <dd className="small mt-0.5 font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <div className="no-scrollbar mt-8 overflow-x-auto max-md:hidden" tabIndex={0} role="region" aria-label="Machine comparison table">
          <table className="num w-full min-w-[44rem] border-collapse text-left">
            <thead>
              <tr className="small text-mute">
                {["Machine", "Model", "Speed", "Pack size", "Power", "Floor space"].map((h) => (
                  <th key={h} scope="col" className="border-b border-line py-3 pr-6 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {machines.map((m) => (
                <tr key={m.slug} className="transition-colors hover:bg-[var(--line)]">
                  <th scope="row" className="border-b border-line py-4 pr-6 font-medium">
                    <Link href={`/machines/${m.slug}`} className="link">
                      {m.name}
                    </Link>
                  </th>
                  <td className="border-b border-line py-4 pr-6 text-soft">{m.model}</td>
                  <td className="border-b border-line py-4 pr-6 text-soft">{m.speed.replace("Up to ", "")}</td>
                  <td className="border-b border-line py-4 pr-6 text-soft">{m.range}</td>
                  <td className="border-b border-line py-4 pr-6 text-soft">{m.power}</td>
                  <td className="border-b border-line py-4 text-soft">{m.footprint}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </section>
  );
}

export { default as Service } from "./Service";

export { default as Footer } from "./Footer";