"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Opti: a small robot made of cartons, built from CSS 3D boxes (no WebGL, so it costs almost nothing).
//
// What he does
//  - sits on the navbar, then flies down the right edge level with how far you have read
//  - does a trick every few seconds, and a special one near a machine (hops into the hero carton, stands on the showroom)
//  - offers a guided tour of the page, and after a while walks you to the quote button
//  - helps with the quote form: sits on the box you are typing in, claps, points at what is missing, celebrates
//  - reacts to you: fast scrolling, a rushing mouse, being picked up, too many taps, shaking the phone, leaving the page
//  - dresses for the page, the time of day and a few festivals; a little brother visits now and then
//  - has a small game (catch the pouches), optional sounds, and a menu to quieten him
// He speaks Hinglish. Every line he says is in the tables just below, so they are easy to change.

type Mode = "sit" | "fly" | "hover" | "sleep";
type Action = { label: string; run(): void };

const says: Record<string, string> = {
  machines: "Chhe machines! Ring ko ghumao.",
  finder: "Do sawaal, aur aapki machine mil jaayegi.",
  all: "Har machine ki poori jaankari yahan hai.",
  inside: "Number dabao, main woh part dikhaunga.",
  stations: "Aath stations. Koi bhi card dabao.",
  industries: "Apna product chuno aur girta hua dekho!",
  detail: "Apni industry yahan dhoondo.",
  service: "Delivery ke baad bhi hum saath hain.",
  questions: "Koi sawaal? Ek dabao.",
  quote: "Yahan likho, aapka pack chhap jaayega!",
};
const tourOrder = ["machines", "finder", "all", "inside", "stations", "industries", "detail", "service", "questions", "quote"];

// his tricks: how long each lasts and what he says while doing it
const tricks: Record<string, { ms: number; line: string }> = {
  juggle: { ms: 3400, line: "Yeh dekho!" },
  dance: { ms: 3200, line: "Pack karo, seal karo, bhej do!" },
  jack: { ms: 1900, line: "Boing!" },
  peek: { ms: 3200, line: "Peekaboo!" },
  oops: { ms: 3000, line: "Oops. Kisi ne dekha to nahi?" },
  sneeze: { ms: 2000, line: "Aachhoo! Masala zyada ho gaya." },
  hearts: { ms: 2600, line: "Aap achhe lagte ho." },
  salute: { ms: 1900, line: "Seva me haazir!" },
  slip: { ms: 1700, line: "Arre! Girte-girte bacha." },
  dizzy: { ms: 2600, line: "Itni tez! Chakkar aa gaya." },
  startle: { ms: 900, line: "Uii!" },
  wake: { ms: 1400, line: "Hain? Main so nahi raha tha." },
  clap: { ms: 1300, line: "Shabash!" },
  party: { ms: 3600, line: "Bhej diya! Aaj hi jawab aayega." },
  sulk: { ms: 5200, line: "Bas! Ab main nahi bolunga." },
  bro: { ms: 6600, line: "Yeh mera chhota bhai, Chhotu!" },
  boxme: { ms: 4600, line: "Dekho, main bhi pack hota hoon..." },
  perch: { ms: 4200, line: "Upar se sab dikhta hai!" },
  knock: { ms: 4200, line: "Price chahiye? Yeh button dabao!" },
  roll: { ms: 1800, line: "Arre arre! Hilao mat!" },
};
const flying = ["juggle", "dance", "jack", "peek", "oops", "sneeze", "hearts", "bro"];
const sitting = ["slip", "juggle", "jack", "hearts", "dance"];
const sectionTrick: Record<string, string> = { machines: "juggle", industries: "oops", service: "salute", quote: "hearts", inside: "jack", stations: "dance" };
const cheers = ["Shabash!", "Wah!", "Bahut badhiya!", "Ek aur!"];

// what he wears on each page; on other pages the clock and the calendar decide
const pageWear: Record<string, string> = { "/machines": "helmet", "/inside": "glasses", "/industries": "chef", "/service": "headset" };
// Diwali moves every year. Check these dates and add new years as they come.
const diwali = ["2027-10-29", "2028-10-17", "2029-11-05", "2030-10-26"];
function dressFor(path: string) {
  for (const p of Object.keys(pageWear)) if (path === p || path.startsWith(`${p}/`)) return { wear: pageWear[p], hello: "" };
  const d = new Date();
  const md = `${d.getMonth() + 1}-${d.getDate()}`;
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  if (md === "12-31" || md === "1-1") return { wear: "party", hello: "Happy New Year! Main Opti hoon." };
  if (md === "1-14" || md === "1-15") return { wear: "kite", hello: "Kai po che! Happy Uttarayan!" };
  if (diwali.includes(iso)) return { wear: "diya", hello: "Happy Diwali! Main Opti hoon." };
  const h = d.getHours();
  if (h >= 22 || h < 5) return { wear: "nightcap", hello: "Itni raat ko? Chalo, main bhi jaagta hoon." };
  if (h >= 5 && h < 10) return { wear: "chai", hello: "Good morning! Chai ho gayi?" };
  return { wear: "", hello: "" };
}

/* ---- sounds: made on the spot, no audio files. Silent until switched on from his menu. ---- */
let audio: AudioContext | null = null;
function tone(freq: number, to: number, dur: number, type: OscillatorType = "sine", at = 0, vol = 0.07) {
  if (!audio) return;
  const o = audio.createOscillator();
  const g = audio.createGain();
  const t = audio.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
const sfx: Record<string, () => void> = {
  beep: () => (tone(880, 880, 0.07, "square", 0, 0.03), tone(1320, 1320, 0.09, "square", 0.09, 0.03)),
  boing: () => tone(180, 620, 0.32, "triangle"),
  pop: () => tone(520, 1040, 0.09, "sine", 0, 0.09),
  down: () => tone(520, 120, 0.4, "sawtooth", 0, 0.04),
  achoo: () => (tone(300, 900, 0.18, "sawtooth", 0, 0.05), tone(900, 90, 0.22, "square", 0.2, 0.05)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, "triangle", i * 0.11, 0.08)),
};
const soundFor: Record<string, string> = { jack: "boing", startle: "boing", wake: "boing", oops: "down", slip: "down", sneeze: "achoo", party: "win", clap: "pop", dizzy: "down", boxme: "boing" };

const Box = ({ w, h, d, x, y, cls = "" }: { w: number; h: number; d: number; x: number; y: number; cls?: string }) => (
  <span className={`bx ${cls}`} style={{ "--w": `${w}px`, "--h": `${h}px`, "--d": `${d}px`, left: x, top: y } as React.CSSProperties}>
    <i className="bx-f" />
    <i className="bx-b" />
    <i className="bx-l" />
    <i className="bx-r" />
    <i className="bx-t" />
    <i className="bx-u" />
  </span>
);

/** The robot itself. Used twice: once for Opti, once (smaller, without clothes) for his little brother. */
function Rig({ dressed = false }: { dressed?: boolean }) {
  return (
    <span className="m-squash" aria-hidden="true">
      <span className="m-rig">
        <span className="m-leg m-l" style={{ left: -6.5, top: -1 }}>
          <Box w={7} h={10} d={7} x={-3.5} y={0} cls="bx-dark" />
        </span>
        <span className="m-leg m-r" style={{ left: 6.5, top: -1 }}>
          <Box w={7} h={10} d={7} x={-3.5} y={0} cls="bx-dark" />
        </span>
        <Box w={24} h={20} d={18} x={-12} y={-20} />
        <span className="m-chest" />
        {dressed && (
          <span className="m-toys">
            <span className="m-toy t1">
              <Box w={7} h={7} d={7} x={-3.5} y={-3.5} />
            </span>
            <span className="m-toy t2">
              <Box w={7} h={7} d={7} x={-3.5} y={-3.5} cls="bx-orange" />
            </span>
            <span className="m-toy t3">
              <Box w={7} h={7} d={7} x={-3.5} y={-3.5} />
            </span>
          </span>
        )}
        <span className="m-arm m-l" style={{ left: -16, top: -18 }}>
          <Box w={6} h={13} d={6} x={-3} y={0} cls="bx-dark" />
        </span>
        <span className="m-arm m-r" style={{ left: 16, top: -18 }}>
          <Box w={6} h={13} d={6} x={-3} y={0} cls="bx-dark" />
          {/* things he can hold */}
          {dressed && (
            <>
              <i className="item item-spanner" />
              <i className="item item-chai" />
              <i className="item item-diya" />
              <i className="item item-kite" />
            </>
          )}
        </span>
        <span className="m-head" style={{ left: 0, top: -21 }}>
          <Box w={34} h={28} d={28} x={-17} y={-28} cls="bx-tape" />
          <span className="m-face">
            <i className="m-eye" />
            <i className="m-eye" />
            <i className="m-mouth" />
            <i className="m-cheek" />
            <i className="m-cheek" />
            {dressed && <i className="wear wear-glasses" />}
          </span>
          <span className="m-ant">
            <i className="m-stick" />
            <i className="m-prop" />
            <i className="m-ball" />
          </span>
          {/* things he can wear */}
          {dressed && (
            <>
              <span className="wear wear-helmet">
                <Box w={30} h={9} d={26} x={-15} y={-38} cls="bx-yellow" />
                <Box w={38} h={2} d={34} x={-19} y={-30} cls="bx-yellow" />
              </span>
              <span className="wear wear-chef">
                <Box w={24} h={14} d={22} x={-12} y={-45} cls="bx-white" />
                <Box w={28} h={5} d={26} x={-14} y={-33} cls="bx-white" />
              </span>
              <span className="wear wear-headset">
                <i className="hs-band" />
                <Box w={4} h={10} d={9} x={-21} y={-19} cls="bx-navy" />
                <Box w={4} h={10} d={9} x={17} y={-19} cls="bx-navy" />
                <i className="hs-mic" />
              </span>
              <span className="wear wear-party">
                <i className="cone" />
                <i className="cone cone-b" />
                <i className="pom" />
              </span>
              <span className="wear wear-nightcap">
                <i className="cone" />
                <i className="cone cone-b" />
                <i className="pom" />
              </span>
            </>
          )}
        </span>
      </span>
    </span>
  );
}

export default function Mascot() {
  const path = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null); // where the game's pouches fall
  const [mode, setMode] = useState<Mode>("sit");
  const [dir, setDir] = useState<"down" | "up">("down");
  const [happy, setHappy] = useState(false);
  const [wave, setWave] = useState(false);
  const [land, setLand] = useState(false);
  const [line, setLine] = useState("");
  const [actions, setActions] = useState<Action[]>([]);
  const [act, setAct] = useState("");
  const [held, setHeld] = useState(false);
  const [tumble, setTumble] = useState(false);
  const [perch, setPerch] = useState(false);
  const [point, setPoint] = useState(false);
  const [shown, setShown] = useState(false);
  const [menu, setMenu] = useState(false);
  const [calm, setCalm] = useState(false);
  const [sound, setSound] = useState(false);
  const [wear, setWear] = useState("");
  const [game, setGame] = useState<{ score: number } | null>(null);
  const bubble = useRef<ReturnType<typeof setTimeout> | null>(null);
  const atEnd = useRef(false);
  const api = useRef<{ play(name: string, line?: string): void; grab(e: React.PointerEvent): void; tour(): void; startGame(): void; stopGame(): void; setCalm(v: boolean): void } | null>(null);

  const say = (text: string, ms = 3600, acts: Action[] = []) => {
    setLine(text);
    setActions(acts);
    if (text) sfx.beep();
    if (bubble.current) clearTimeout(bubble.current);
    bubble.current = setTimeout(() => {
      setLine("");
      setActions([]);
    }, ms);
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const store = (k: string) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    };
    const told = new Set<string>();
    const pos = { x: window.innerWidth * 0.7, y: -80 };
    let state: Mode = "sit";
    let lastScroll = 0;
    let lastY = window.scrollY;
    // Page measurements are kept here and refreshed only when they change.
    // Asking the browser for them on every frame made it lay the page out again each time, which is slow on a phone.
    const view = { y: window.scrollY, w: window.innerWidth, h: window.innerHeight, page: document.documentElement.scrollHeight };
    const onSize = () => {
      view.w = window.innerWidth;
      view.h = window.innerHeight;
      view.page = document.documentElement.scrollHeight;
    };
    const sized = new ResizeObserver(onSize);
    sized.observe(document.body);
    let lastMove = performance.now();
    let stillSince = performance.now();
    let scale = 1;
    let raf = 0;
    let last = 0;
    let waveAt = performance.now() + 1400;
    let acting = "";
    let actEnd = 0;
    let nextTrick = performance.now() + 7000;
    let deck: string[] = [];
    const trail: [number, number][] = [];
    let dizzy = false;
    let startledAt = 0;
    let hold: { dx: number; dy: number; moved: number } | null = null;
    let ptr = { x: window.innerWidth / 2, y: 0, t: 0 };
    const opened = performance.now();
    let quiet = store("packy-calm") === "1";
    let quoted = false;
    let nudged = false;
    let left = false;
    let taps: number[] = [];
    let sulking = 0;
    let selfScroll = 0; // until when the page is moving because he moved it (that must not make him dizzy)
    const glide = (to: number | HTMLElement | null) => {
      if (to === null) return;
      selfScroll = performance.now() + 2600;
      if (typeof to === "number") window.scrollTo({ top: to, behavior: "smooth" });
      else to.scrollIntoView({ behavior: "smooth" });
    };
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
    // a place he has been sent to: beside a button, on top of a form field, onto a machine
    let goal: { at(): { x: number; y: number } | null; until: number; perch?: boolean; point?: boolean } | null = null;
    let tour: { steps: string[]; i: number; nextAt: number } | null = null;
    let play3: { score: number; nextDrop: number; items: { el: HTMLElement; x: number; y: number; v: number; r: number }[] } | null = null;

    setCalm(quiet);
    setSound(false);
    const dress = dressFor(path);
    setWear(dress.wear);

    const set = (m: Mode) => {
      if (m === state) return;
      if (state === "fly" && (m === "hover" || m === "sit")) {
        setLand(true);
        later(() => setLand(false), 420);
      }
      state = m;
      setMode(m);
    };
    const send = (g: typeof goal) => {
      goal = g;
      setPerch(!!g?.perch);
      setPoint(!!g?.point);
    };
    const play = (name: string, text?: string) => {
      const tr = tricks[name];
      if (!tr) return;
      acting = name;
      actEnd = performance.now() + tr.ms;
      nextTrick = actEnd + 3500 + Math.random() * 3500;
      setAct(name);
      if (soundFor[name]) sfx[soundFor[name]]();
      // a celebration or a sulk happens on the spot: he does not fly home in the middle of it
      if ((name === "party" || name === "sulk") && !goal) {
        const here = { x: pos.x, y: pos.y };
        send({ at: () => here, until: actEnd });
      }
      const words = text ?? tr.line;
      if (words) say(words, Math.max(1800, tr.ms));
    };
    const draw = (from: string[]) => {
      if (!deck.length) deck = [...from].sort(() => Math.random() - 0.5);
      return deck.pop()!;
    };
    const inView = (r: DOMRect) => r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4;

    /* ---- tricks that need a machine nearby ---- */
    const special = () => {
      // home page, top: hop into the carton the hero machine is filling
      const label = Array.from(document.querySelectorAll<HTMLElement>("main button, main p, main span")).find((n) => /in this carton/.test(n.textContent || "") && n.children.length === 0 && n.getBoundingClientRect().width > 0);
      if (label && window.scrollY < 120 && window.innerWidth >= 768) {
        send({ at: () => (label.isConnected ? { x: label.getBoundingClientRect().left - 6, y: label.getBoundingClientRect().top + 36 } : null), until: performance.now() + 4600 });
        play("boxme");
        later(() => say("Main bhi pack ho gaya!", 2200), 3000);
        return true;
      }
      // the showroom: stand on top of the front machine
      const stage = document.querySelector<HTMLElement>("#machines canvas");
      if (stage && inView(stage.getBoundingClientRect())) {
        send({ at: () => ({ x: stage.getBoundingClientRect().left + stage.getBoundingClientRect().width / 2, y: stage.getBoundingClientRect().top + stage.getBoundingClientRect().height * 0.2 }), until: performance.now() + 4200, perch: true });
        play("perch");
        return true;
      }
      return false;
    };

    /* ---- the guided tour ---- */
    const showStep = () => {
      if (!tour) return;
      const id = tour.steps[tour.i];
      const sec = document.getElementById(id);
      if (!sec) return endTour();
      glide(sec.getBoundingClientRect().top + window.scrollY - 90);
      const thing = sec.querySelector<HTMLElement>("canvas, form, .dial, .svc, ol, ul") ?? sec;
      tour.nextAt = performance.now() + 9500;
      send({
        at: () => {
          const r = thing.getBoundingClientRect();
          return { x: Math.max(60, Math.min(window.innerWidth - 50, r.right - 36)), y: Math.max(140, Math.min(window.innerHeight - 170, r.top + 80)) };
        },
        until: Infinity,
        point: true,
      });
      const lastStep = tour.i === tour.steps.length - 1;
      later(
        () =>
          tour &&
          say(`${tour.i + 1}/${tour.steps.length}  ${says[id]}`, 9000, [
            { label: lastStep ? "Ho gaya" : "Aage", run: nextStep },
            ...(lastStep ? [] : [{ label: "Bas", run: endTour }]),
          ]),
        900,
      );
    };
    const nextStep = () => {
      if (!tour) return;
      if (++tour.i >= tour.steps.length) return endTour(true);
      showStep();
    };
    const endTour = (done = false) => {
      tour = null;
      send(null);
      if (done === true) play("hearts", "Bas itna hi! Price chahiye to form bhar do.");
      else say("Theek hai. Jab chaho, mujhe bula lena.", 2600);
    };
    const startTour = () => {
      const steps = tourOrder.filter((id) => document.getElementById(id));
      if (!steps.length) return say("Is page par ghumane ko kuchh nahi hai.", 2400);
      stopGame();
      tour = { steps, i: 0, nextAt: 0 };
      showStep();
    };

    /* ---- the game: catch ten pouches ---- */
    const stopGame = (won = false) => {
      if (!play3) return;
      play3.items.forEach((it) => it.el.remove());
      play3 = null;
      setGame(null);
      if (won === true) play("party", "Das ke das! Aap to packing expert ho!");
    };
    const startGame = () => {
      tour = null;
      send(null);
      play3 = { score: 0, nextDrop: performance.now() + 700, items: [] };
      setGame({ score: 0 });
      say("Pouch pakdo! Mujhe mouse ya ungli se hilao.", 3200);
    };

    /* ---- listeners ---- */
    const onScroll = () => {
      const y = window.scrollY;
      view.y = y;
      if (Math.abs(y - lastY) > 2) {
        setDir(y > lastY ? "down" : "up");
        lastY = y;
        lastScroll = performance.now();
      }
    };
    const onMove = (e: PointerEvent) => {
      const t = performance.now();
      lastMove = t;
      if (hold) {
        hold.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
        pos.x = e.clientX - hold.dx;
        pos.y = e.clientY - hold.dy;
        return;
      }
      const rush = Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) / Math.max(1, t - ptr.t);
      ptr = { x: e.clientX, y: e.clientY, t };
      if (e.pointerType !== "mouse") return;
      const dx = e.clientX - pos.x;
      const dy = e.clientY - (pos.y - 36 * scale);
      const len = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, len / 240);
      el.style.setProperty("--ex", `${((dx / len) * 2.6 * reach).toFixed(2)}px`);
      el.style.setProperty("--ey", `${((dy / len) * 2.2 * reach).toFixed(2)}px`);
      if (rush > 2.2 && len < 70 && t - startledAt > 7000 && !acting && state !== "fly" && !quiet && !play3) {
        startledAt = t;
        play("startle");
      }
    };
    const onUp = () => {
      if (!hold) return;
      const carried = hold.moved > 8;
      hold = null;
      setHeld(false);
      if (carried) return say("Wheee!", 1800);
      const now = performance.now();
      if (now < sulking) return;
      // tapped too many times: he sulks, then forgives
      taps = [...taps.filter((t) => now - t < 6000), now];
      if (taps.length >= 6 && !quiet) {
        taps = [];
        sulking = now + 5200;
        play("sulk");
        later(() => play("hearts", "Achha theek hai, maaf kiya."), 5300);
        return;
      }
      setHappy(true);
      later(() => setHappy(false), 1300);
      if (atEnd.current && window.scrollY > 200) {
        say("Upar chalte hain!", 2200);
        glide(0);
      } else if (!quiet && !(Math.random() < 0.4 && special())) play(draw(window.scrollY < 70 ? sitting : flying));
    };
    // anything that counts as asking for a price
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest?.('a[href*="wa.me"]')) quoted = true;
    };
    // the quote form: sit on the box being typed in
    const formField = (t: EventTarget | null) => (t instanceof HTMLElement && t.matches("#quote input, #quote select") ? t : null);
    const cheered = new Set<string>();
    const onFocus = (e: FocusEvent) => {
      const f = formField(e.target);
      if (!f || quiet || play3) return;
      tour = null;
      send({ at: () => (f.isConnected ? { x: f.getBoundingClientRect().right - 24, y: f.getBoundingClientRect().top + 3 } : null), until: Infinity, perch: true });
      if (!told.has("form")) {
        told.add("form");
        say("Main yahin baitha hoon. Aap likho.", 2600);
      }
    };
    const onBlur = (e: FocusEvent) => {
      const f = formField(e.target) as HTMLInputElement | null;
      if (!f) return;
      if (f.value.trim() && !cheered.has(f.name)) {
        cheered.add(f.name);
        play("clap", cheers[cheered.size % cheers.length]);
      }
      // leave the form when the typing stops, unless he has been sent somewhere else in the meantime
      const was = goal;
      later(() => !formField(document.activeElement) && goal === was && send(null), 500);
    };
    const onSubmit = (e: Event) => {
      if (!(e.target instanceof HTMLElement) || !e.target.closest("#quote")) return;
      later(() => {
        const warn = document.querySelector("#quote [role=alert]")?.textContent?.trim();
        if (warn) {
          const empty = Array.from(document.querySelectorAll<HTMLInputElement>("#quote input")).find((i) => (i.name === "product" || i.name === "name") && !i.value.trim());
          if (empty) send({ at: () => ({ x: empty.getBoundingClientRect().right - 24, y: empty.getBoundingClientRect().top + 3 }), until: performance.now() + 5000, perch: true, point: true });
          say("Yeh khana khali hai. Ise bhar do.", 3600);
        } else {
          quoted = true;
          const here = { x: pos.x, y: pos.y };
          send({ at: () => here, until: performance.now() + 3600 });
          play("party");
        }
      }, 80);
    };
    // the mouse leaves by the top of the window: one last word
    const onLeave = (e: MouseEvent) => {
      if (e.relatedTarget || e.clientY > 0 || left || quoted || quiet || play3 || performance.now() - opened < 8000) return;
      left = true;
      send({ at: () => ({ x: window.innerWidth / 2, y: 150 }), until: performance.now() + 7000 });
      setWave(true);
      later(() => setWave(false), 1700);
      say("Ja rahe ho? Ek baar price to pooch lo!", 7000, [{ label: "Quote maango", run: () => glide(document.getElementById("quote")) }]);
    };
    // shaking the phone
    let shookAt = 0;
    const onShake = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a || quiet) return;
      const g = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
      const now = performance.now();
      if (g > 24 && now - shookAt > 4000) {
        shookAt = now;
        dizzy = true;
        play("roll");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onSize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("devicemotion", onShake);
    document.addEventListener("click", onClick, true);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);
    document.addEventListener("submit", onSubmit, true);
    document.documentElement.addEventListener("mouseleave", onLeave);

    api.current = {
      play,
      tour: startTour,
      startGame,
      stopGame: () => stopGame(),
      setCalm(v) {
        quiet = v;
        setCalm(v);
        try {
          localStorage.setItem("packy-calm", v ? "1" : "0");
        } catch {}
        tour = null;
        send(null);
        stopGame();
        acting = "";
        setAct("");
        say(v ? "Theek hai, main chup baithta hoon." : "Main wapas aa gaya!", 2400);
      },
      grab(e) {
        // iPhones ask before they let a page feel the phone being shaken; a tap is the moment to ask
        const dm = window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
        if (dm?.requestPermission && e.pointerType === "touch") dm.requestPermission().catch(() => {});
        if (play3) return;
        hold = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, moved: 0 };
        acting = "";
        setAct("");
        setHeld(true);
        later(() => hold && hold.moved > 8 && say("Arre! Mujhe neeche rakho!", 2600), 450);
      },
    };

    const seat = () => {
      const bar = document.querySelector<HTMLElement>(".nav-bar");
      if (!bar) return null;
      const kids = Array.from(bar.children).filter((k) => !k.classList.contains("nav-glare")) as HTMLElement[];
      const group = kids[kids.length - 1].getBoundingClientRect();
      let from = kids[0].getBoundingClientRect().right;
      for (const k of kids.slice(1, -1)) {
        const r = k.getBoundingClientRect();
        if (r.width > 0) from = Math.max(from, r.right);
      }
      const b = bar.getBoundingClientRect();
      return { x: from + (group.left - from) / 2, y: b.bottom + 1, room: group.left - from };
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t;
      const now = performance.now();
      const w = view.w;
      const h = view.h;
      const phone = w < 768;
      const top = view.y < 70;
      const moving = now - lastScroll < 200;
      const menuOpen = !!document.querySelector(".menu.open");

      /* where he should be */
      let tx: number;
      let ty: number;
      let sent = false;
      if (goal && now > goal.until) send(null);
      const g = goal && !quiet && !play3 ? goal.at() : null;
      // his seat on the menu bar is only measured while he is actually sitting on it
      const s = top && !play3 && !quiet && !g ? seat() : null;
      if (play3) {
        // the game: he runs along the bottom under the pointer
        scale = phone ? 0.95 : 1.25;
        tx = Math.max(30, Math.min(w - 30, ptr.x));
        ty = h - (phone ? 150 : 90);
      } else if (quiet) {
        scale = phone ? 0.6 : 0.75;
        tx = w - (phone ? 24 : 34);
        ty = h - (phone ? 92 : 26);
      } else if (g) {
        sent = true;
        scale = phone ? 0.74 : 0.95;
        tx = g.x;
        ty = g.y;
      } else if (top && s) {
        tx = s.x;
        ty = s.y;
        scale = Math.max(0.56, Math.min(1, (s.room - 6) / 50)) * (phone ? 0.92 : 1);
      } else {
        const max = view.page - h;
        const read = max > 0 ? view.y / max : 0;
        scale = phone ? 0.74 : w < 1500 ? 0.9 : 1.08;
        tx = w - (phone ? 30 : w < 1500 ? 40 : 60);
        ty = 150 + read * (h - (phone ? 330 : 250));
        atEnd.current = read > 0.985;
      }

      const k = reduce ? 1 : 1 - Math.pow(play3 ? 0.00002 : state === "fly" ? 0.0015 : 0.01, dt);
      const vx = hold ? 0 : (tx - pos.x) * k;
      if (!hold) {
        pos.x += vx;
        pos.y += (ty - pos.y) * k;
      }
      const far = !hold && !play3 && Math.hypot(tx - pos.x, ty - pos.y) > 14;

      trail.push([now, view.y]);
      while (trail.length > 2 && now - trail[0][0] > 450) trail.shift();
      const spinning = moving && !reduce && !quiet && now > selfScroll && Math.abs(view.y - trail[0][1]) > Math.max(650, h * 0.85);
      if (spinning) dizzy = true;
      setTumble(spinning);

      /* what he is doing */
      const wasAsleep = state === "sleep";
      if (hold || play3) {
        set("hover");
        stillSince = now;
      } else if (moving || far) {
        // a trick that travels with him (hopping into the carton, knocking on the button) is not cut short by the trip
        if (acting && !sent) {
          acting = "";
          setAct("");
        }
        set("fly");
        stillSince = now;
      } else if ((top && !sent) || quiet || (sent && goal?.perch)) set("sit");
      else if (now - Math.max(stillSince, lastMove) > 26000 && now > actEnd && !tour) set("sleep");
      else set("hover");
      if (wasAsleep && state === "fly") later(() => state !== "fly" && !acting && play("wake"), 700);

      if (acting && now > actEnd) {
        acting = "";
        setAct("");
      }
      if (dizzy && !moving && !far && state !== "fly" && !acting) {
        dizzy = false;
        play("dizzy");
      }
      const busy = !!acting || !!hold || !!tour || !!play3 || !!goal || quiet || reduce || now < sulking;
      // a trick now and then, while someone is there to watch
      if (!busy && now > nextTrick && now - stillSince > 2500 && now - Math.max(lastMove, lastScroll) < 18000 && (state === "hover" || state === "sit")) {
        if (!(Math.random() < 0.3 && special())) play(draw(state === "sit" ? sitting : flying));
      }
      // the tour moves on by itself if nobody presses Aage
      if (tour && tour.nextAt && now > tour.nextAt) nextStep();
      // forty-five seconds without asking for a price: walk them to the button (only while they are still there, and awake)
      if (!busy && !quoted && !nudged && now - opened > 45000 && !moving && state !== "sleep" && now - Math.max(lastMove, lastScroll) < 15000) {
        nudged = true;
        const cta = document.querySelector<HTMLElement>(".nav:not(.nav-hidden) .nav-bar a.btn");
        if (cta && cta.getBoundingClientRect().width > 0) {
          send({ at: () => ({ x: cta.getBoundingClientRect().left - 16, y: cta.getBoundingClientRect().bottom + 1 }), until: now + 5200, perch: true });
          play("knock");
          cta.classList.add("packy-poke");
          later(() => cta.classList.remove("packy-poke"), 5200);
        } else say("Price chahiye? Do minute me form bhar do.", 6000, [{ label: "Form kholo", run: () => glide(document.getElementById("quote")) }]);
      }

      // a word about the section he has stopped at
      if (state === "hover" && !busy && now - stillSince > 500 && now - stillSince < 560) {
        if (atEnd.current && !told.has("end")) {
          told.add("end");
          say("Bas, page khatam. Upar jaana ho to mujhe dabao!", 5200);
        } else
          for (const id of Object.keys(says)) {
            const r = document.getElementById(id)?.getBoundingClientRect();
            if (r && r.top < h * 0.45 && r.bottom > h * 0.55 && !told.has(id)) {
              told.add(id);
              if (sectionTrick[id]) play(sectionTrick[id], says[id]);
              else say(says[id]);
              break;
            }
          }
      }
      if (state === "sit" && now > waveAt && !busy) {
        waveAt = now + 9000 + Math.random() * 5000;
        setWave(true);
        later(() => setWave(false), 1700);
      }

      /* the game */
      if (play3 && field.current) {
        if (now > play3.nextDrop) {
          play3.nextDrop = now + 520 + Math.random() * 380;
          const item = document.createElement("i");
          item.className = "pk-fall";
          field.current.appendChild(item);
          play3.items.push({ el: item, x: 30 + Math.random() * (w - 60), y: -40, v: (phone ? 190 : 250) + Math.random() * 120, r: Math.random() * 360 });
        }
        for (const it of [...play3.items]) {
          it.y += it.v * dt;
          it.r += 90 * dt;
          it.el.style.transform = `translate(${it.x}px, ${it.y}px) rotate(${it.r}deg)`;
          const caught = Math.abs(it.x - pos.x) < 38 * scale && it.y > pos.y - 84 * scale && it.y < pos.y - 30 * scale;
          if (caught || it.y > h + 40) {
            it.el.remove();
            play3.items.splice(play3.items.indexOf(it), 1);
            if (caught) {
              play3.score++;
              sfx.pop();
              setGame({ score: play3.score });
              setHappy(true);
              later(() => setHappy(false), 350);
              if (play3.score >= 10) {
                stopGame(true);
                break;
              }
            }
          }
        }
      }

      el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      el.style.setProperty("--lean", `${Math.max(-16, Math.min(16, vx * 2.2)).toFixed(1)}deg`);
      // his words are drawn at full size however small he is, and open below him when he is near the top of the screen
      el.style.setProperty("--s", scale.toFixed(3));
      el.classList.toggle("m-under", state !== "sit" && pos.y - 96 * scale < 84);
      el.style.opacity = menuOpen ? "0" : "1";
    };
    raf = requestAnimationFrame(loop);
    setShown(true);

    // hello, and on the first visit an offer to show the page
    later(() => {
      if (quiet) return;
      let first = false;
      try {
        first = !sessionStorage.getItem("packy-met");
        sessionStorage.setItem("packy-met", "1");
      } catch {}
      if (first) say(dress.hello || "Namaste! Main Opti hoon. Page ghuma doon?", 9000, [{ label: "Haan, dikhao", run: startTour }, { label: "Nahi", run: () => say("Theek hai! Scroll karo, main saath chalunga.", 2600) }]);
      else say(dress.hello || "Phir aa gaye! Scroll karo, main saath hoon.", 3600);
    }, 1600);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      stopGame();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onSize);
      sized.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("devicemotion", onShake);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
      document.removeEventListener("submit", onSubmit, true);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.querySelector(".packy-poke")?.classList.remove("packy-poke");
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const toggleSound = () => {
    if (sound) {
      audio?.close();
      audio = null;
      setSound(false);
    } else {
      try {
        audio = new AudioContext();
        setSound(true);
        sfx.win();
      } catch {}
    }
  };
  const pick = (fn: () => void) => () => {
    setMenu(false);
    fn();
  };

  return (
    <>
      {/* the game: a dimmed screen that pouches fall down */}
      {game && (
        <div className="pk-game" onPointerDown={(e) => e.preventDefault()}>
          <div ref={field} className="pk-field" aria-hidden="true" />
          <p className="pk-hud">
            <span className="display num text-[1.6rem]">{game.score} / 10</span>
            <span className="small">pouch pakde</span>
            <button type="button" className="btn btn-glass !min-h-9 !px-4" onClick={() => api.current?.stopGame()}>
              Khel band karo
            </button>
          </p>
        </div>
      )}

      {/* phone: his menu opens as a sheet above the call bar, where it is easy to tap */}
      {menu && (
        <div className="pk-sheet">
          {!calm && <button type="button" onClick={pick(() => api.current?.tour())}>Page ghumao</button>}
          {!calm && <button type="button" onClick={pick(() => api.current?.startGame())}>Khel khelo</button>}
          <button type="button" onClick={pick(toggleSound)}>{sound ? "Awaaz band" : "Awaaz chalu"}</button>
          <button type="button" onClick={pick(() => api.current?.setCalm(!calm))}>{calm ? "Opti ko jagao" : "Opti ko shaant karo"}</button>
          <button type="button" className="pk-close" onClick={() => setMenu(false)}>Band karo</button>
        </div>
      )}

      <div
        ref={root}
        className={`mascot m-${mode} m-${dir} ${act ? `m-act m-${act}` : ""} ${held ? "m-held" : ""} ${tumble ? "m-tumble" : ""} ${happy ? "m-happy" : ""} ${wave ? "m-wave" : ""} ${land ? "m-land" : ""} ${perch ? "m-perch" : ""} ${point ? "m-point" : ""} ${calm ? "m-calm" : ""} ${game ? "m-game" : ""} ${wear ? `w-${wear}` : ""} ${menu ? "m-menu-open" : ""} ${shown ? "" : "invisible"}`}
      >
        <span className={`m-bubble ${line ? "is-on" : ""} ${actions.length ? "has-actions" : ""}`} aria-hidden="true">
          {line}
          {actions.length > 0 && (
            <span className="m-actions">
              {actions.map((a) => (
                <button
                  key={a.label}
                  type="button"
                  onClick={() => {
                    setLine("");
                    setActions([]);
                    a.run();
                  }}
                >
                  {a.label}
                </button>
              ))}
            </span>
          )}
        </span>
        <span className="m-zz" aria-hidden="true">
          <b>z</b>
          <b>z</b>
          <b>z</b>
        </span>
        <span className="m-fx" aria-hidden="true">
          <b className="fx-note">♪</b>
          <b className="fx-note">♫</b>
          <b className="fx-note">♪</b>
          <b className="fx-heart">♥</b>
          <b className="fx-heart">♥</b>
          <b className="fx-heart">♥</b>
          <b className="fx-star">✦</b>
          <b className="fx-star">✦</b>
          <b className="fx-star">✦</b>
          <b className="fx-dust" />
          <b className="fx-dust" />
          <b className="fx-dust" />
          <b className="fx-dust" />
          <b className="fx-bang">!</b>
          {Array.from({ length: 14 }, (_, i) => (
            <b key={i} className="fx-conf" style={{ "--a": `${i * 26 - 180}deg`, "--d": `${44 + (i % 4) * 14}px`, "--c": ["#ff5a1f", "#ffd35a", "#9fe8ff", "#ff5a7a", "#7ee08a"][i % 5] } as React.CSSProperties} />
          ))}
        </span>
        <button
          type="button"
          className="m-hit"
          onPointerDown={(e) => api.current?.grab(e)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && api.current?.play("dance")}
          onPointerEnter={() => setHappy(true)}
          onPointerLeave={() => setHappy(false)}
          aria-label="Opti the box robot. Tap him for a trick, or pick him up and carry him."
        />
        <span className="m-shadow" aria-hidden="true" />
        <Rig dressed />
        {/* his little brother, who drops in now and then to throw a box about */}
        <span className="m-kid" aria-hidden="true">
          <Rig />
          <i className="bro-box" />
        </span>

        {/* his menu */}
        <button type="button" className="m-more" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-label="Opti's menu">
          <i />
          <i />
          <i />
        </button>
        {menu && (
          <span className="m-panel">
            {!calm && <button type="button" onClick={pick(() => api.current?.tour())}>Page ghumao</button>}
            {!calm && <button type="button" onClick={pick(() => api.current?.startGame())}>Khel khelo</button>}
            <button type="button" onClick={pick(toggleSound)}>{sound ? "Awaaz band" : "Awaaz chalu"}</button>
            <button type="button" onClick={pick(() => api.current?.setCalm(!calm))}>{calm ? "Opti ko jagao" : "Opti ko shaant karo"}</button>
          </span>
        )}
      </div>
    </>
  );
}