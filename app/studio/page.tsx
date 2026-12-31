"use client";

import { useEffect, useRef } from "react";
import { createStage } from "@/lib/stage";
import type { ModelKind } from "@/lib/models";

// Internal page used to photograph the 3D models into /public/renders.
// Open /studio?kind=vffs to see one model on its own.
export default function Studio() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const kind = (q.get("kind") || "vffs") as ModelKind;
    const stage = createStage(ref.current!, kind, { still: true, azimuth: Number(q.get("az") ?? 0.62), elevation: Number(q.get("el") ?? 0.3) });
    stage.render();
    if (q.get("export")) {
      import("three/examples/jsm/exporters/GLTFExporter.js").then(({ GLTFExporter }) => {
        new GLTFExporter().parse(
          stage.model,
          (buf) => {
            const bytes = new Uint8Array(buf as ArrayBuffer);
            let bin = "";
            for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
            (window as unknown as { __glb: string }).__glb = btoa(bin);
          },
          (e) => console.error(e),
          { binary: true },
        );
      });
    }
    (window as unknown as { __ready: boolean }).__ready = true;
    return () => stage.dispose();
  }, []);
  return <canvas ref={ref} style={{ width: 1400, height: 1400, display: "block" }} />;
}
