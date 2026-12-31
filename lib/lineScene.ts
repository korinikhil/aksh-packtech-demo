import * as THREE from "three";
import { createStage, tick } from "./stage";
import { buildModel, type ModelKind } from "./models";

type Hooks = {
  /** where station `i`'s label belongs on the canvas, in pixels */
  place(i: number, x: number, y: number, show: boolean): void;
  touched(): void;
};

// The complete line as one running 3D scene: every station stands in order on one floor, all working.
// A track of light shows the way the product goes, and the camera travels along the line from station to station.
export function createLine(canvas: HTMLCanvasElement, kinds: ModelKind[], hooks: Hooks) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = window.innerWidth < 768;
  const stage = createStage(canvas, kinds[0], { rim: true, maxDpr: phone ? 1.5 : 2 });
  const { scene, camera, renderer } = stage;
  scene.remove(stage.pivot);
  const fog = new THREE.Fog(0x0a1230, 20, 40);
  scene.fog = fog;

  // the stage lights one machine; widen its shadow so the whole line casts one
  scene.traverse((o) => {
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight && l.castShadow) {
      const c = l.shadow.camera;
      c.left = -9;
      c.right = 9;
      c.top = 6;
      c.bottom = -6;
      c.far = 40;
      c.updateProjectionMatrix();
      l.shadow.mapSize.set(2048, 1024);
    }
  });

  // stations side by side, in order, with a walkway between them
  const GAP = 0.7;
  let cursor = 0;
  const stations = kinds.map((kind, i) => {
    const model = buildModel(kind);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const holder = new THREE.Group();
    model.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    holder.add(model);
    const x = cursor + size.x / 2;
    cursor += size.x + GAP;
    holder.position.x = x;
    scene.add(holder);
    return { kind, model, holder, x, w: size.x, h: size.y, d: size.z, grow: 0, i };
  });
  const total = cursor - GAP;
  stations.forEach((s) => {
    s.x -= total / 2;
    s.holder.position.x = s.x;
  });

  const grid = new THREE.GridHelper(40, 80, 0x3d5cc9, 0x1b2a66);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.35;
  grid.position.y = -0.002;
  scene.add(grid);

  // the way the product goes: in at the top of the weigher, through each station, out as a case
  const [a, b, c, d] = stations;
  const path = new THREE.CatmullRomCurve3(
    [
      [a.x, a.h + 0.9],
      [a.x, a.h - 0.1],
      [a.x, 0.75],
      [(a.x + b.x) / 2, 0.55],
      [b.x - b.w * 0.36, b.h * 0.72],
      [b.x - b.w * 0.3, b.h + 0.25],
      [b.x - b.w * 0.3, 1.0],
      [b.x + b.w * 0.2, 0.86],
      [c.x - c.w / 2, 0.98],
      [c.x + c.w / 2, 0.98],
      [d.x - d.w * 0.2, 0.95],
      [d.x + d.w / 2 + 0.5, 0.92],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0.02)),
    false,
    "catmullrom",
    0.35,
  );
  const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 260, 0.011, 6), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.4, fog: false, depthTest: false }));
  tube.renderOrder = 5;
  scene.add(tube);
  const sparks = Array.from({ length: 9 }, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffc7a6, transparent: true, fog: false, depthTest: false }));
    m.renderOrder = 6;
    scene.add(m);
    return m;
  });

  // a ring of light on the floor under the station being shown
  const spot = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0, side: THREE.DoubleSide, fog: false }));
  spot.rotation.x = -Math.PI / 2;
  spot.position.y = 0.006;
  scene.add(spot);

  // camera: looks at a point, from a direction, at a distance
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const want = { x: 0, y: 1, az: -0.6, el: 0.26, dist: 14 };
  const now = { x: 0, y: 1, az: -1.5, el: 0.5, dist: 22 };
  let focus = -1;
  let turn = 0; // extra turn from dragging
  const aim = () => {
    const asp = camera.aspect;
    if (focus < 0) {
      const az = asp > 1.6 ? -0.5 : -1.0; // on a narrow screen, look down the length of the line instead
      want.az = az;
      want.el = asp > 1.6 ? 0.24 : 0.3;
      want.x = asp > 1.6 ? 0 : -total * 0.12;
      want.y = 1.0;
      want.dist = ((total / 2) * Math.cos(az) + 1.3) / (tan * asp) + (total / 2) * Math.abs(Math.sin(az)) * 0.55;
    } else {
      const s = stations[focus];
      want.az = -0.5;
      want.el = 0.2;
      want.x = s.x;
      want.y = s.h * 0.5;
      want.dist = Math.max((s.h * 0.74) / tan, (s.w * 0.5 + s.d * 0.3 + 0.35) / (tan * asp));
    }
  };
  const frame = () => {
    const w = canvas.clientWidth;
    const h = Math.max(canvas.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.far = 120;
    camera.updateProjectionMatrix();
    aim();
  };
  frame();
  window.addEventListener("resize", frame);

  // drag to look round
  let down = false;
  let lastX = 0;
  const onDown = (e: PointerEvent) => {
    down = true;
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!down) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    if (Math.abs(dx) > 1) hooks.touched();
    turn = Math.max(-1.3, Math.min(1.3, turn - (dx / Math.max(canvas.clientWidth, 320)) * 3));
  };
  const onUp = () => (down = false);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  let visible = false;
  let seen = false;
  const watch = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    if (visible) seen = true;
  }, { threshold: 0.15 });
  watch.observe(canvas);

  let raf = 0;
  let last = 0;
  let clock = 0;
  let intro = reduce ? 1 : 0;
  const v = new THREE.Vector3();
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    clock += dt;
    if (seen) intro = Math.min(1, intro + dt / 2.2);

    const k = reduce ? 1 : 1 - Math.pow(0.012, dt);
    now.x += (want.x - now.x) * k;
    now.y += (want.y - now.y) * k;
    now.az += (want.az + turn - now.az) * k;
    now.el += (want.el - now.el) * k;
    now.dist += (want.dist - now.dist) * k;
    camera.position.set(now.x + Math.sin(now.az) * Math.cos(now.el) * now.dist, now.y + Math.sin(now.el) * now.dist, Math.cos(now.az) * Math.cos(now.el) * now.dist);
    camera.lookAt(now.x, now.y, 0);
    fog.near = now.dist + 5;
    fog.far = now.dist + 22;

    stations.forEach((s, i) => {
      // stations rise into place one after another the first time the line is seen
      const g = Math.max(0, Math.min(1, intro * 1.9 - i * 0.3));
      const up = 1 - Math.pow(1 - g, 3);
      s.holder.scale.setScalar(Math.max(0.001, 0.7 + 0.3 * up));
      s.holder.position.y = -(1 - up) * 1.2;
      s.holder.visible = g > 0.01;
      tick(s.model, s.kind, clock + i * 0.41);

      v.set(s.x, s.h + 0.28, 0).project(camera);
      hooks.place(i, ((v.x + 1) / 2) * canvas.clientWidth, ((1 - v.y) / 2) * canvas.clientHeight, g > 0.9 && v.z < 1 && Math.abs(v.x) < 1.05);
    });

    // light running along the track
    (tube.material as THREE.MeshBasicMaterial).opacity = 0.4 * Math.min(1, intro * 2);
    sparks.forEach((m, j) => {
      const u = (clock * 0.06 + j / sparks.length) % 1;
      m.position.copy(path.getPointAt(u));
      m.scale.setScalar((0.7 + Math.sin(clock * 6 + j) * 0.2) * Math.min(1, u * 12, (1 - u) * 12) * Math.min(1, intro * 2));
    });

    const sm = spot.material as THREE.MeshBasicMaterial;
    if (focus >= 0) {
      const s = stations[focus];
      spot.position.x += (s.x - spot.position.x) * k;
      const r = Math.max(s.w, s.d) * 0.62;
      spot.scale.setScalar(spot.scale.x + (r - spot.scale.x) * k);
      sm.opacity += (0.75 + Math.sin(clock * 2.6) * 0.2 - sm.opacity) * k;
    } else sm.opacity += (0 - sm.opacity) * k;

    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  return {
    /** Show one station close up, or the whole line with -1. */
    focus(i: number) {
      focus = i;
      turn = 0;
      aim();
    },
    dispose() {
      cancelAnimationFrame(raf);
      watch.disconnect();
      window.removeEventListener("resize", frame);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      stage.dispose();
    },
  };
}