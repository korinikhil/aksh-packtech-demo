"use client";

import { useState } from "react";
import { company, waLink } from "@/lib/site";
import { LOGO_BOX, LOGO_PATH } from "@/lib/logo";
import Tilt from "./Tilt";

const field = "well mt-2 h-12 w-full rounded-xl px-4 text-white placeholder:text-white/35 focus:outline-none";
const blank = { product: "", weight: "", speed: "", name: "", city: "" };

// No server needed: the form writes a WhatsApp message and opens the chat with the sales number.
export default function Enquiry({ machine }: { machine?: string }) {
  const [error, setError] = useState("");
  const [v, setV] = useState(blank);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV((old) => ({ ...old, [k]: e.target.value }));
  const order: (keyof typeof blank)[] = ["product", "weight", "speed", "name", "city"];
  const filled = order.filter((k) => v[k].trim()).length;

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const get = (k: keyof typeof blank) => v[k].trim();
    if (!get("product") || !get("name")) {
      setError("Add your name and what you pack, then send again.");
      return;
    }
    setError("");
    const lines = [
      `Hello ${company.name}, I need a quote.`,
      machine ? `Machine: ${machine}` : "",
      `Product: ${get("product")}`,
      get("weight") ? `Pack size: ${get("weight")}` : "",
      get("speed") ? `Speed needed: ${get("speed")}` : "",
      `Name: ${get("name")}`,
      get("city") ? `City: ${get("city")}` : "",
    ].filter(Boolean);
    window.open(waLink(lines.join("\n")), "_blank", "noopener");
  }

  return (
    <section id="quote" className="relative overflow-hidden">
      <div className="grid-floor absolute inset-x-[-20%] top-[58%] h-[70%]" aria-hidden="true" />
      <div className="absolute top-1/2 left-1/2 -z-10 h-[34rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]" aria-hidden="true" />
      <div className="wrap relative grid gap-12 py-20 md:py-32 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div className="flex flex-col">
          <h2 className="display lit text-[clamp(2.6rem,5.8vw,5.75rem)]">
            Tell us what <span className="block opacity-45">you pack.</span>
          </h2>
          <p className="mt-7 max-w-md text-soft" data-reveal="up">
            We reply the same working day with the right machine, a price and a delivery date. No sales visit needed for a first quote.
          </p>

          {/* your pack, printed as you type */}
          <div className="mt-10 flex items-center gap-6 sm:gap-9" data-reveal="up">
            <Tilt max={16} className="pk-wrap shrink-0">
              <div className={`pk ${filled === order.length ? "is-full" : ""}`} aria-hidden="true">
                <span className="pk-seal pk-top" />
                <span className="pk-seal pk-bot" />
                <span className="pk-shine" />
                <span className="pk-face pop">
                  <svg viewBox={`0 0 ${LOGO_BOX} ${LOGO_BOX}`} className="h-6 w-6">
                    <path d={LOGO_PATH} fill="currentColor" fillRule="evenodd" />
                  </svg>
                  <span key={`p${v.product}`} className="pk-line display mt-2 block text-[1.15rem] leading-[1.05] break-words">{v.product.trim() || "Your product"}</span>
                  <span key={`w${v.weight}`} className="pk-line small num mt-1.5 block opacity-85">Net {v.weight.trim() || "weight"}</span>
                  <span className="pk-label mt-auto block">
                    <span key={`s${v.speed}`} className="pk-line num block">{v.speed ? `${v.speed} a minute` : "Speed: not sure yet"}</span>
                    <span key={`n${v.name}|${v.city}`} className="pk-line block truncate">{v.name.trim() ? `For ${v.name.trim()}${v.city.trim() ? `, ${v.city.trim()}` : ""}` : "Packed for you"}</span>
                  </span>
                </span>
              </div>
              <span className="pk-floor" aria-hidden="true" />
            </Tilt>
            <div className="min-w-0">
              <p className="display t-md">This is your pack.</p>
              <p className="small mt-2 max-w-[15rem] text-soft">Fill in the form and watch it get printed. Move your mouse over it to turn it.</p>
              <p className="small num mt-4 flex items-center gap-3 text-white/80" aria-live="polite">
                <span className="flex gap-1" aria-hidden="true">
                  {order.map((k) => (
                    <i key={k} className={`pk-pip ${v[k].trim() ? "is-on" : ""}`} />
                  ))}
                </span>
                {filled} of {order.length} filled
              </p>
            </div>
          </div>

          <dl className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-auto lg:pt-14" data-stagger="up">
            <div className="ind-row rounded-[1.35rem] p-5">
              <dt className="small text-mute">Call sales</dt>
              <dd className="t-md display num mt-2">
                <a href={`tel:${company.phoneDisplay.replace(/\s/g, "")}`} className="link">
                  {company.phoneDisplay}
                </a>
              </dd>
            </div>
            <div className="ind-row rounded-[1.35rem] p-5">
              <dt className="small text-mute">Visit the factory</dt>
              <dd className="small num mt-2 max-w-[15rem] text-soft">{company.address}</dd>
            </div>
          </dl>
        </div>

        <form onSubmit={send} noValidate className="show-plate glass self-start rounded-[2rem] p-6 md:p-8">
          {/* one bar per answer; they light as the form fills */}
          <div className="mb-6 flex gap-1.5" aria-hidden="true">
            {order.map((k) => (
              <i key={k} className={`form-bar ${v[k].trim() ? "is-on" : ""}`} />
            ))}
          </div>
          {machine && <p className="small mb-6 rounded-xl bg-white/10 px-4 py-3">Quote for: {machine}</p>}
          <div className="small grid gap-5 sm:grid-cols-2">
            <label className="block text-soft sm:col-span-2">
              What do you pack?
              <input name="product" value={v.product} onChange={set("product")} className={field} placeholder="Namkeen, tea, edible oil" autoComplete="off" maxLength={40} />
            </label>
            <label className="block text-soft">
              Pack size
              <input name="weight" value={v.weight} onChange={set("weight")} className={field} placeholder="200 g" autoComplete="off" maxLength={20} />
            </label>
            <label className="block text-soft">
              Packs a minute
              <select name="speed" value={v.speed} onChange={set("speed")} className={`${field} [&>option]:bg-[#15171b]`}>
                <option value="">Not sure yet</option>
                <option>Up to 30</option>
                <option>30 to 60</option>
                <option>60 to 120</option>
                <option>More than 120</option>
              </select>
            </label>
            <label className="block text-soft">
              Your name
              <input name="name" value={v.name} onChange={set("name")} className={field} autoComplete="name" maxLength={40} />
            </label>
            <label className="block text-soft">
              City
              <input name="city" value={v.city} onChange={set("city")} className={field} autoComplete="address-level2" maxLength={30} />
            </label>
          </div>
          <p role="alert" className="small mt-4 min-h-5 text-accent">
            {error}
          </p>
          <button type="submit" className="btn btn-white btn-live mt-2 w-full">
            Send on WhatsApp
            <span className="btn-ico" aria-hidden="true">
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" />
              </svg>
            </span>
          </button>
          <p className="small mt-3 text-center text-mute">Opens WhatsApp with your details filled in.</p>
        </form>
      </div>
    </section>
  );
}