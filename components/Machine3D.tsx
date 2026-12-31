"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import type { ModelKind } from "@/lib/models";

export type Hotspot = { label: string; at: [number, number, number] };

type Props = {
  kind: ModelKind;
  /** Still render shown while the 3D model loads, and kept if the device cannot draw 3D. */
  poster: string;
  label: string;
  hotspots?: Hotspot[];
  active?: number;
  onPick?: (i: number) => void;
  className?: string;
};

const ANIMATED: ModelKind[] = ["vffs", "rotary", "weigher", "liquid", "cartoner", "checkweigher"];

// A real-time 3D viewer for one machine.
//  - drag to look round it from any side, pinch or use the buttons to zoom
//  - it turns slowly by itself until you touch it
//  - working parts run; "Take apart" separates every part, "Put together" brings them back
//  - numbered points are fixed to places on the machine and follow it as it turns
export default function Machine3D({ kind, poster, label, hotspots = [], active = -1, onPick, className = "" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [apart, setApart] = useState(false);
  const [running, setRunning] = useState(true);
  // values the render loop reads; React state is only for the buttons
  const want = useRef({ az: -0.55, el: 0.24, zoom: 1, apart: 0, running: true, touched: false, focus: -1 });
  const animated = ANIMATED.includes(kind);

  useEffect(() => {
    want.current.apart = apart ? 1 : 0;
  }, [apart]);
  useEffect(() => {
    want.current.running = running;
  }, [running]);

  // turn to face the chosen point
  useEffect(() => {
    const h = hotspots[active];
    if (!h) return;
    const w = want.current;
    const target = Math.atan2(h.at[0], h.at[2]) * 0.75;
    // go the short way round
    w.az += Math.atan2(Math.sin(target - w.az), Math.cos(target - w.az));
    w.el = 0.3;
    w.zoom = 0.76;
    w.touched = true;
    w.focus = active;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    let alive = true;
    let dispose = () => {};
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      try {
        const [{ createStage, tick }, THREE] = await Promise.all([import("@/lib/stage"), import("three")]);
        if (!alive || !canvas.current) return;
        const el = canvas.current;
        const stage = createStage(el, kind, { azimuth: want.current.az, elevation: want.current.el, rim: true, distance: window.innerWidth < 768 ? 0.86 : 1.0, maxDpr: window.innerWidth < 768 ? 1.5 : 2 });
        const w = want.current;
        // it arrives in pieces and comes together the first time it is seen
        const now = { az: w.az - 1.2, el: w.el, zoom: 1.25, apart: reduce ? 0 : 1 };

        // a turntable plinth under the machine, with a ring of light round its edge
        const pr = Math.max(stage.size.x, stage.size.z) * 0.74;
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr * 1.06, 0.1, 80), new THREE.MeshStandardMaterial({ color: 0x16214d, metalness: 0.55, roughness: 0.32 }));
        plinth.position.y = -0.054;
        plinth.receiveShadow = true;
        const glow = new THREE.Mesh(new THREE.TorusGeometry(pr * 1.03, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.8 }));
        glow.rotation.x = Math.PI / 2;
        glow.position.y = -0.006;
        stage.scene.add(plinth, glow);

        // remember where every part sits, and which way it flies when the machine is taken apart
        const middle = new THREE.Vector3(0, stage.size.y / 2, 0);
        const parts = stage.model.children.map((c) => {
          const box = new THREE.Box3().setFromObject(c);
          const away = box.getCenter(new THREE.Vector3()).sub(middle);
          away.y *= 0.7;
          return { c, home: c.position.clone(), turn: c.rotation.clone(), scale: c.scale.clone(), away };
        });

        // drag to orbit
        let down = false;
        let lx = 0;
        let ly = 0;
        const pinch = new Map<number, { x: number; y: number }>();
        let pinchStart = 0;
        let zoomStart = 1;
        const onDown = (e: PointerEvent) => {
          pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pinch.size === 2) {
            const [a, b] = [...pinch.values()];
            pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
            zoomStart = w.zoom;
            return;
          }
          down = true;
          lx = e.clientX;
          ly = e.clientY;
          w.touched = true;
          el.setPointerCapture(e.pointerId);
        };
        const onMove = (e: PointerEvent) => {
          if (pinch.has(e.pointerId)) pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pinch.size === 2) {
            const [a, b] = [...pinch.values()];
            w.zoom = Math.max(0.55, Math.min(1.3, (zoomStart * pinchStart) / Math.max(40, Math.hypot(a.x - b.x, a.y - b.y))));
            return;
          }
          if (!down) return;
          w.az -= ((e.clientX - lx) / el.clientWidth) * 4.2;
          if (e.pointerType === "mouse") w.el = Math.max(-0.05, Math.min(1.1, w.el + ((e.clientY - ly) / el.clientHeight) * 2.2));
          lx = e.clientX;
          ly = e.clientY;
        };
        const onUp = (e: PointerEvent) => {
          pinch.delete(e.pointerId);
          down = false;
        };
        el.addEventListener("pointerdown", onDown);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerup", onUp);
        el.addEventListener("pointercancel", onUp);

        let visible = true;
        const vis = new IntersectionObserver((e) => (visible = e[0].isIntersecting));
        vis.observe(el);
        const onResize = () => stage.place();
        window.addEventListener("resize", onResize);

        const v = new THREE.Vector3();
        const toCam = new THREE.Vector3();
        let frame = 0;
        let clock = 0;
        let last = 0;
        const loop = (t: number) => {
          frame = requestAnimationFrame(loop);
          if (!visible) return;
          const dt = Math.min(0.05, (t - (last || t)) / 1000);
          last = t;
          if (w.running && !reduce) clock += dt;
          if (!w.touched && !reduce) w.az += dt * 0.25; // slow turn until someone takes hold

          const k = 1 - Math.pow(0.001, dt); // smooth follow
          now.az += (w.az - now.az) * k;
          now.el += (w.el - now.el) * k;
          now.zoom += (w.zoom - now.zoom) * k;
          now.apart += (w.apart - now.apart) * k;
          stage.orbit(now.az, now.el, now.zoom * (1 + now.apart * 0.28));

          // parts: back to their place, run the mechanism, then spread them if the machine is apart
          for (const p of parts) {
            p.c.position.copy(p.home);
            p.c.rotation.copy(p.turn);
            p.c.scale.copy(p.scale);
          }
          tick(stage.model, kind, clock);
          if (now.apart > 0.002) for (const p of parts) p.c.position.addScaledVector(p.away, now.apart * 0.62);

          (glow.material as THREE.MeshBasicMaterial).opacity = 0.62 + Math.sin(t / 420) * 0.26;
          stage.render();

          // keep the numbered points fixed to the machine
          const rect = el.getBoundingClientRect();
          hotspots.forEach((h, i) => {
            const dot = dots.current[i];
            if (!dot) return;
            v.set(h.at[0], h.at[1], h.at[2]).add(stage.model.position);
            toCam.copy(stage.camera.position).sub(v);
            const facing = toCam.x * h.at[0] + toCam.z * h.at[2] > -0.15; // on the side we are looking at
            v.project(stage.camera);
            dot.style.transform = `translate(${((v.x + 1) / 2) * rect.width}px, ${((1 - v.y) / 2) * rect.height}px)`;
            dot.style.opacity = now.apart > 0.3 ? "0" : facing ? "1" : "0.4";
            dot.dataset.flip = v.x > 0 ? "1" : ""; // its label opens toward the middle of the stage
          });
        };
        frame = requestAnimationFrame(loop);
        setReady(true);

        dispose = () => {
          cancelAnimationFrame(frame);
          vis.disconnect();
          window.removeEventListener("resize", onResize);
          el.removeEventListener("pointerdown", onDown);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerup", onUp);
          el.removeEventListener("pointercancel", onUp);
          stage.dispose();
        };
      } catch {
        setFailed(true); // no WebGL: the still render stays
      }
    };

    // load the 3D code only when the viewer is close to the screen
    const io = new IntersectionObserver(
      (e) => {
        if (!e[0].isIntersecting) return;
        io.disconnect();
        start();
      },
      { rootMargin: "500px" },
    );
    if (wrap.current) io.observe(wrap.current);

    return () => {
      alive = false;
      io.disconnect();
      dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  const zoomBy = (f: number) => {
    const w = want.current;
    w.zoom = Math.max(0.55, Math.min(1.3, w.zoom * f));
    w.touched = true;
  };
  const reset = () => {
    const w = want.current;
    w.az = -0.55;
    w.el = 0.24;
    w.zoom = 1;
    w.touched = false;
    setApart(false);
    onPick?.(-1);
  };

  const tool = "grid h-10 min-w-10 place-items-center rounded-full px-3 text-[0.82rem] font-medium whitespace-nowrap transition-colors hover:bg-white/15";

  return (
    <div ref={wrap} className={`overflow-hidden ${className}`}>
      {/* still render: visible until the live model is ready */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt={failed ? label : ""} className={`pointer-events-none absolute inset-[9%] h-[82%] w-[82%] object-contain transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`} />

      <canvas ref={canvas} role="img" aria-label={`${label}. Live 3D model: drag to look round it.`} className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`} />

      {/* numbered points that follow the machine */}
      {ready &&
        hotspots.map((h, i) => (
          <button
            key={h.label}
            ref={(n) => {
              dots.current[i] = n;
            }}
            type="button"
            onClick={() => onPick?.(i)}
            aria-label={`Show on the machine: ${h.label}`}
            aria-pressed={i === active}
            className={`hot absolute top-0 left-0 -mt-4 -ml-4 transition-opacity duration-300 ${i === active ? "z-10" : ""}`}
          >
            <span className={`relative grid h-8 w-8 place-items-center rounded-full text-[0.8rem] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_3px_0_rgba(0,0,0,0.35),0_8px_14px_rgba(0,0,0,0.4)] transition-all duration-300 ${i === active ? "scale-125 bg-accent text-white" : "bg-white text-navy hover:scale-110"}`}>
              <span className={`absolute inset-0 rounded-full ${i === active ? "pulse" : ""}`} />
              {i + 1}
            </span>
            {i === active && <span className="callout">{h.label}</span>}
          </button>
        ))}

      {/* controls */}
      {ready && (
        <div className="glass absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full p-1 text-white md:bottom-5">
          <button type="button" className={tool} onClick={() => setApart((a) => !a)} aria-pressed={apart}>
            {apart ? "Put together" : "Take apart"}
          </button>
          {animated && (
            <button type="button" className={tool} onClick={() => setRunning((r) => !r)} aria-pressed={!running}>
              {running ? "Stop" : "Run"}
            </button>
          )}
          <span className="mx-0.5 h-5 w-px bg-white/15" aria-hidden="true" />
          <button type="button" className={tool} onClick={() => zoomBy(0.85)} aria-label="Zoom in">
            +
          </button>
          <button type="button" className={tool} onClick={() => zoomBy(1.18)} aria-label="Zoom out">
            −
          </button>
          <button type="button" className={tool} onClick={reset} aria-label="Reset the view">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M2.5 8a5.5 5.5 0 1 0 1.7-3.97M2.5 2.5v2.8h2.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}

      <p className="small pointer-events-none absolute top-4 right-4 flex items-center gap-2 text-white/60 md:top-6 md:right-6">
        <span className={`h-2 w-2 rounded-full ${ready ? "pulse bg-accent" : "bg-white/40"}`} aria-hidden="true" />
        {failed ? "Still image" : ready ? "Live 3D, drag to rotate" : "Loading 3D"}
      </p>
    </div>
  );
}