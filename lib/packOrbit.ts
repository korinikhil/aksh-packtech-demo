import * as THREE from "three";
import { createStage } from "./stage";
import { buildModel, type ModelKind } from "./models";

export type Flow = "snack" | "spice" | "bean" | "oil" | "soap" | "nut";
export type PackSpec = { kind: ModelKind; flow: Flow };
type Hooks = { index(i: number): void; touched(): void };

// Packs circle a ring of light. The chosen one flies to the middle, turns to show itself,
// and a stream of its product spirals down into it. Drag to spin the circle, tap a pack to choose it.
export function createPackOrbit(canvas: HTMLCanvasElement, specs: PackSpec[], hooks: Hooks) {
  const n = specs.length;
  const CZ = 2.2; // the chosen pack stands in front of the circle, so nothing passes across it
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = window.innerWidth < 768;

  const stage = createStage(canvas, specs[0].kind, { rim: true, shadow: false, maxDpr: phone ? 1.5 : 2 });
  const { scene, camera, renderer } = stage;
  scene.remove(stage.pivot);
  scene.fog = new THREE.Fog(0x0a1230, 8.5, 13);

  const world = new THREE.Group(); // leans toward the pointer
  scene.add(world);

  const packs = specs.map((sp, i) => {
    const model = buildModel(sp.kind);
    // open the rigid packs so the product has somewhere to go: lids and caps come off,
    // and the jar is shown filled with what it is being packed with
    if (sp.kind === "p-jar" || sp.kind === "p-bottle")
      model.traverse((o) => {
        const mesh = o as THREE.Mesh;
        const name = (mesh.material as THREE.Material | undefined)?.name;
        if (name === "accent") mesh.visible = false;
        if (name === "liquid" && sp.kind === "p-jar") mesh.material = new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.85 });
      });
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const mid = box.getCenter(new THREE.Vector3());
    model.position.sub(mid);
    const inner = new THREE.Group();
    inner.add(model);
    inner.scale.setScalar(1 / Math.max(size.y, size.x * 1.15));
    const holder = new THREE.Group();
    holder.add(inner);
    holder.userData.index = i;
    world.add(holder);
    // how far above its middle the mouth of this pack is, for a pack of height 1
    const mouth = (size.y * inner.scale.x) / 2;
    return { holder, mouth, pos: new THREE.Vector3(0, 0, -4), scale: 0.001, spin: i * 1.3, lean: i * 0.9 };
  });

  // two rings of light under the chosen pack
  const ringMat = (o: number) => new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: o, fog: false });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.012, 8, 120), ringMat(0.9));
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.006, 8, 120), ringMat(0.45));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.05, 64), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.07, depthWrite: false, fog: false }));
  [ringA, ringB, disc].forEach((r) => {
    r.rotation.x = Math.PI / 2;
    r.position.set(0, -1.02, CZ);
    world.add(r);
  });
  disc.rotation.x = -Math.PI / 2;
  // the path the other packs travel on
  const track = new THREE.Mesh(new THREE.TorusGeometry(1, 0.004, 6, 160), new THREE.MeshBasicMaterial({ color: 0x8fb0ff, transparent: true, opacity: 0.22 }));
  world.add(track);

  // ---- product -------------------------------------------------------------
  // Every industry pours its own product, shaped and moving like the real thing:
  // sev and chips tumble, masala is a fine dust, coffee beans and tea leaves fall together,
  // oil is one unbroken stream with drops splashing off it, detergent powder goes in while
  // bubbles float back out, and dry fruit is almonds, cashews and raisins.
  type Mode = "fall" | "dust" | "stream" | "drop" | "rise";
  type Bit = { mesh: THREE.InstancedMesh; mode: Mode; size: [number, number, number]; seeds: { u: number; a: number; r: number; s: number; v: number }[] };
  const few = phone ? 0.6 : 1;
  const solid = (color: number, rough = 0.55) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  const bit = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number, mode: Mode, size: [number, number, number] = [1, 1, 1]): Bit => {
    const c = Math.max(4, Math.round(count * (mode === "stream" ? 1 : few)));
    const mesh = new THREE.InstancedMesh(geo, mat, c);
    mesh.frustumCulled = false;
    mesh.visible = false;
    world.add(mesh);
    return { mesh, mode, size, seeds: Array.from({ length: c }, (_, i) => ({ u: Math.random(), a: Math.random() * Math.PI * 2, r: 0.45 + Math.random() * 0.75, s: 0.7 + Math.random() * 0.6, v: 0.75 + ((i * 37) % 50) / 100 })) };
  };
  const ball = (r: number, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h);
  const flows: Record<Flow, Bit[]> = {
    snack: [
      bit(new THREE.CylinderGeometry(0.011, 0.011, 0.17, 6), solid(0xf2b23a), 90, "fall"), // sev
      bit(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 12), solid(0xf7d27a), 34, "fall"), // chips
      bit(ball(0.022), solid(0x9c6b2f), 26, "fall"), // peanuts
    ],
    spice: [bit(ball(0.012, 6, 5), solid(0xd2391e, 0.8), 420, "dust"), bit(ball(0.011, 6, 5), solid(0xf0a12b, 0.8), 240, "dust")],
    bean: [
      bit(ball(0.038), solid(0x4e2c17, 0.4), 80, "fall", [1, 0.72, 0.6]), // coffee beans
      bit(new THREE.BoxGeometry(0.06, 0.004, 0.024), solid(0x37431f, 0.7), 80, "fall"), // tea leaves
    ],
    oil: [
      bit(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 14), new THREE.MeshPhysicalMaterial({ color: 0xf5b21e, roughness: 0.12, metalness: 0, clearcoat: 1, emissive: 0x7a4a00, emissiveIntensity: 0.35 }), 44, "stream"),
      bit(ball(0.022), new THREE.MeshPhysicalMaterial({ color: 0xf5b21e, roughness: 0.12, clearcoat: 1, emissive: 0x7a4a00, emissiveIntensity: 0.35 }), 26, "drop"),
    ],
    soap: [
      bit(ball(0.012, 6, 5), solid(0xf2f6ff, 0.8), 300, "dust"),
      bit(ball(0.012, 6, 5), solid(0x4d8dff, 0.8), 120, "dust"),
      bit(ball(0.07, 18, 14), new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, roughness: 0.04, metalness: 0.15, transparent: true, opacity: 0.3, clearcoat: 1, depthWrite: false }), 34, "rise"), // bubbles
    ],
    nut: [
      bit(ball(0.05), solid(0xa46a35, 0.6), 46, "fall", [0.6, 1, 0.42]), // almonds
      bit(new THREE.TorusGeometry(0.032, 0.017, 7, 12, Math.PI * 1.15), solid(0xecd6a8, 0.5), 40, "fall"), // cashews
      bit(ball(0.022), solid(0x3f2326, 0.5), 40, "fall", [1, 0.8, 0.8]), // raisins
    ],
  };
  const amount = specs.map(() => 0); // how much of each industry's product is in the air, 0 to 1
  // a small ring of light where the product meets the mouth of the pack
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.006, 6, 48), new THREE.MeshBasicMaterial({ color: 0xffd9c2, transparent: true, opacity: 0.8, fog: false }));
  lip.rotation.x = Math.PI / 2;
  world.add(lip);
  const dummy = new THREE.Object3D();

  // sizes that depend on the shape of the stage
  const lay = { rx: 2.5, rz: 1.5, big: 1.6, small: 0.78 };
  const frame = () => {
    const w = canvas.clientWidth;
    const h = Math.max(canvas.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0.55, 9.4);
    camera.lookAt(0, -0.05, 0);
    camera.updateProjectionMatrix();
    const half = 9.4 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
    lay.rx = Math.max(1.15, Math.min(2.7, half - 0.55));
    lay.rz = lay.rx < 1.8 ? 1.7 : 1.5;
    lay.big = lay.rx < 1.8 ? 1.25 : 1.6;
    [ringA, ringB, disc].forEach((r) => (r.position.y = -(lay.big * 0.5 + 0.22)));
    lay.small = lay.rx < 1.8 ? 0.6 : 0.78;
    track.scale.set(lay.rx, lay.rz, 1);
  };
  track.rotation.x = Math.PI / 2 - 0.54;
  frame();
  window.addEventListener("resize", frame);

  let chosen = 0;
  let landed = 0; // the chosen pack only starts receiving once it has arrived in the middle
  let spin = 0; // where the circle is, in radians
  let spinTo = 0;
  const point = { x: 0, y: 0, tx: 0, ty: 0 };

  // pointer: lean toward it, drag to spin, tap to choose
  const ray = new THREE.Raycaster();
  let down = false;
  let moved = 0;
  let lastX = 0;
  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };
  const onDown = (e: PointerEvent) => {
    down = true;
    moved = 0;
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    const p = local(e);
    point.tx = p.x;
    point.ty = p.y;
    if (!down) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    if (moved > 6) {
      spinTo += (dx / Math.max(canvas.clientWidth, 320)) * 4;
      hooks.touched();
    }
  };
  const onUp = (e: PointerEvent) => {
    if (!down) return;
    down = false;
    if (moved > 6) return;
    ray.setFromCamera(local(e), camera);
    const hit = ray.intersectObjects(packs.map((p) => p.holder), true)[0];
    if (!hit) return;
    let o: THREE.Object3D | null = hit.object;
    while (o && o.userData.index === undefined) o = o.parent;
    if (o) {
      hooks.touched();
      api.go(o.userData.index);
    }
  };
  const onLeave = () => {
    point.tx = 0;
    point.ty = 0;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);

  let visible = false;
  let seen = false;
  const watch = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    if (visible) seen = true;
  }, { threshold: 0.12 });
  watch.observe(canvas);

  let raf = 0;
  let last = 0;
  let clock = 0;
  let intro = reduce ? 1 : 0;
  let rush = 0; // a burst of speed in the stream when the pack changes
  const target = new THREE.Vector3();
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    clock += dt;
    if (seen) intro = Math.min(1, intro + dt / 1.8);
    const open = 1 - Math.pow(1 - intro, 3);
    rush = Math.max(0, rush - dt * 1.4);

    if (!reduce && !down) spinTo += dt * 0.16;
    spin += (spinTo - spin) * Math.min(1, dt * 5);
    point.x += (point.tx - point.x) * Math.min(1, dt * 3);
    point.y += (point.ty - point.y) * Math.min(1, dt * 3);
    world.rotation.y = point.x * 0.22;
    world.rotation.x = -point.y * 0.1;

    // the packs that are not chosen share the circle evenly
    let seat = 0;
    packs.forEach((p, i) => {
      const k = Math.min(1, dt * 3.2);
      if (i === chosen) {
        target.set(0, 0.02 + Math.sin(clock * 1.3) * 0.05, CZ);
        p.scale += (lay.big * open - p.scale) * k;
        landed = p.pos.distanceTo(target) < 0.25 ? Math.min(1, landed + dt * 2.5) : 0;
        p.spin += dt * 0.7;
        p.holder.rotation.set(0, p.spin, Math.sin(clock * 0.9) * 0.05);
      } else {
        const a = spin + (seat / (n - 1)) * Math.PI * 2;
        seat++;
        const far = 1 + (1 - open) * 1.6; // they sweep in from outside the first time
        target.set(Math.cos(a) * lay.rx * far, Math.sin(a) * lay.rz * -0.6 + Math.sin(clock * 0.8 + i * 1.7) * 0.08, Math.sin(a) * lay.rz * far);
        // packs shrink as they pass in front so they slip under the chosen one instead of covering it
        p.scale += (lay.small * open * (1 - Math.max(0, Math.sin(a)) * 0.4) - p.scale) * k;
        p.spin += dt * 0.5;
        p.lean += dt * 0.35;
        p.holder.rotation.set(Math.sin(p.lean) * 0.35, p.spin, Math.cos(p.lean * 0.8) * 0.3);
      }
      p.pos.lerp(target, reduce ? 1 : k);
      p.holder.position.copy(p.pos);
      // the pack in the middle swells a little with every beat, as if it were taking the product in
      p.holder.scale.setScalar(Math.max(0.001, p.scale * (i === chosen ? 1 + Math.sin(clock * 7) * 0.012 * landed : 1)));
    });

    // light rings
    const beat = 0.7 + Math.sin(clock * 2.6) * 0.2;
    (ringA.material as THREE.MeshBasicMaterial).opacity = beat * open;
    ringA.rotation.z = clock * 0.4;
    const wave = (clock * 0.45) % 1;
    ringB.scale.setScalar(0.72 + wave * 0.5);
    (ringB.material as THREE.MeshBasicMaterial).opacity = (1 - wave) * 0.6 * open;

    // the product
    const mouthY = 0.02 + lay.big * packs[chosen].mouth;
    lip.position.set(0, mouthY + 0.02, CZ);
    lip.scale.setScalar((0.8 + ((clock * 1.6) % 1) * 0.9) * landed);
    (lip.material as THREE.MeshBasicMaterial).opacity = (1 - ((clock * 1.6) % 1)) * 0.8 * landed;
    specs.forEach((sp, i) => {
      amount[i] += ((i === chosen ? landed : 0) - amount[i]) * Math.min(1, dt * (i === chosen ? 3 : 6));
      const am = amount[i] * open;
      const top = 0.02 + lay.big * packs[i].mouth;
      for (const b of flows[sp.flow]) {
        b.mesh.visible = am > 0.01;
        if (!b.mesh.visible) continue;
        const count = b.seeds.length;
        for (let j = 0; j < count; j++) {
          const g = b.seeds[j];
          if (b.mode === "stream") {
            // one unbroken thread of liquid that sways as it comes down
            const f = j / (count - 1);
            const y = top - 0.05 + f * 1.85;
            const sway = Math.sin(y * 3.2 - clock * 5) * 0.022 * f + Math.sin(clock * 1.1) * 0.05 * f * f;
            dummy.position.set(sway, y, CZ);
            dummy.rotation.set(0, 0, 0);
            const thick = (0.75 + Math.sin(y * 9 - clock * 9) * 0.12 + f * 0.25) * am;
            dummy.scale.set(thick, 1, thick);
          } else if (b.mode === "drop") {
            // drops that jump off where the stream lands
            g.u += dt * 0.9 * g.v;
            if (g.u > 1) g.u -= 1;
            const out = g.u * 0.34 * g.r;
            dummy.position.set(Math.cos(g.a) * out, top + 0.04 + g.u * 0.5 - g.u * g.u * 0.62, CZ + Math.sin(g.a) * out * 0.7);
            dummy.scale.setScalar(g.s * am * (1 - g.u));
          } else if (b.mode === "rise") {
            // bubbles float up and out of the pack, wobble, and pop
            g.u += dt * 0.15 * g.v;
            if (g.u > 1) g.u -= 1;
            const r = 0.08 + g.u * 0.95 * g.r;
            const a = g.a + g.u * 2.2 + Math.sin(clock * 1.4 + g.a * 3) * 0.3;
            dummy.position.set(Math.cos(a) * r, top + 0.1 + g.u * 1.75, CZ + Math.sin(a) * r * 0.6);
            dummy.scale.setScalar(g.s * am * Math.min(1, g.u * 7) * (g.u > 0.88 ? (1 - g.u) * 8.3 : 1) * (1 + Math.sin(clock * 5 + g.a * 5) * 0.06));
          } else {
            // pieces and powder come down a narrowing funnel of air into the mouth of the pack
            const dust = b.mode === "dust";
            g.u += dt * ((dust ? 0.3 : 0.2) + rush * 0.6) * g.v;
            if (g.u > 1) g.u -= 1;
            const fall = 1 - g.u;
            const r = 0.025 + Math.pow(fall, dust ? 1.25 : 1.5) * (dust ? 0.6 : 1.1) * g.r;
            const a = g.a + g.u * (dust ? 3.5 : 6.5) + clock * 0.4;
            dummy.position.set(Math.cos(a) * r, top + Math.pow(fall, 1.12) * 1.8, CZ + Math.sin(a) * r * 0.7);
            if (!dust) dummy.rotation.set(g.a + clock * g.v * 2.6, g.a * 2 + clock * g.v * 1.9, g.a * 3);
            const sc = g.s * am * Math.min(1, g.u * 9, fall * 6 + 0.12);
            dummy.scale.set(b.size[0] * sc, b.size[1] * sc, b.size[2] * sc);
          }
          dummy.updateMatrix();
          b.mesh.setMatrixAt(j, dummy.matrix);
        }
        b.mesh.instanceMatrix.needsUpdate = true;
      }
    });

    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  const api = {
    go(i: number) {
      const next = ((i % n) + n) % n;
      if (next === chosen) return;
      chosen = next;
      rush = 1;
      hooks.index(chosen);
    },
    dispose() {
      cancelAnimationFrame(raf);
      watch.disconnect();
      window.removeEventListener("resize", frame);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      stage.dispose();
    },
  };
  return api;
}