import * as THREE from "three";
import { createStage, tick } from "./stage";
import { buildModel, type ModelKind } from "./models";

type Hooks = {
  /** the machine now at the front */
  index(i: number): void;
  /** the visitor took hold of the turntable */
  touched(): void;
};

// A showroom turntable. Every machine stands on its own plinth round one big ring.
// The ring turns to bring a machine to the front, where it is lit, runs, and slowly shows itself off.
export function createShowroom(canvas: HTMLCanvasElement, kinds: ModelKind[], hooks: Hooks) {
  const n = kinds.length;
  const step = (Math.PI * 2) / n;
  const R = 3.7;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = () => window.innerWidth < 768;

  const stage = createStage(canvas, kinds[0], { rim: true, maxDpr: phone() ? 1.5 : 2 });
  const { scene, camera, renderer } = stage;
  scene.remove(stage.pivot); // the stage brings one machine of its own; the ring holds them all instead
  scene.fog = new THREE.Fog(0x0a1230, 7, 13.5);

  const ring = new THREE.Group();
  ring.position.z = -R;
  scene.add(ring);

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x16214d, metalness: 0.55, roughness: 0.32 });
  const BASE_YAW = -0.5;
  const slots = kinds.map((kind, i) => {
    const slot = new THREE.Group();
    slot.position.set(Math.sin(i * step) * R, 0, Math.cos(i * step) * R);
    slot.rotation.y = i * step; // cancels the ring's turn when this slot is at the front

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.34, 0.09, 72), plinthMat);
    plinth.position.y = 0.045;
    plinth.receiveShadow = true;
    const glow = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.014, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0, fog: false }));
    glow.rotation.x = Math.PI / 2;
    glow.position.y = 0.092;
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.3, 2.1, 72), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.004;

    // every machine is brought to the same footprint so none dwarfs its neighbour
    const model = buildModel(kind);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const mid = box.getCenter(new THREE.Vector3());
    const s = Math.min(2.15 / Math.max(size.x, size.z), 2.35 / size.y);
    model.position.set(-mid.x, -box.min.y, -mid.z);
    const holder = new THREE.Group();
    holder.add(model);
    holder.scale.setScalar(s);
    holder.position.y = 0.09;
    holder.rotation.y = BASE_YAW;

    slot.add(plinth, glow, halo, holder);
    ring.add(slot);
    return { kind, model, holder, glow, halo, s, yaw: BASE_YAW, lit: 0 };
  });

  // camera: a little above eye level, far enough back that the front machine always fits
  const frame = () => {
    const w = canvas.clientWidth;
    const h = Math.max(canvas.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const d = Math.max(7.7, 1.32 / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect));
    camera.position.set(0, 2.3, d);
    camera.lookAt(0, 1.2, 0);
    camera.updateProjectionMatrix();
    const fog = scene.fog as THREE.Fog;
    fog.near = d + 0.2;
    fog.far = d + 5.6;
  };
  frame();
  window.addEventListener("resize", frame);

  // where the ring is, in machines: 2 means the third machine is at the front
  let target = 0;
  let pos = -0.9; // starts part-turned and swings in
  let shown = -1;
  const mod = (v: number) => ((Math.round(v) % n) + n) % n;
  const announce = () => {
    const i = mod(target);
    if (i !== shown) {
      shown = i;
      hooks.index(i);
    }
  };

  // drag sideways to turn the ring
  let down = false;
  let startX = 0;
  let startTarget = 0;
  const onDown = (e: PointerEvent) => {
    down = true;
    startX = e.clientX;
    startTarget = target;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) hooks.touched();
    target = startTarget - (dx / Math.max(canvas.clientWidth, 320)) * (phone() ? 2.2 : 3.6);
    announce();
  };
  const onUp = () => {
    if (!down) return;
    down = false;
    // a short flick is enough to move one place
    const moved = target - startTarget;
    target = Math.abs(moved) > 0.12 ? startTarget + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved))) : startTarget;
    announce();
  };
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
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    clock += dt;
    if (seen) intro = Math.min(1, intro + dt / 1.6);

    pos += (target - pos) * (reduce ? 1 : 1 - Math.pow(0.0025, dt));
    ring.rotation.y = -pos * step;

    slots.forEach((sl, i) => {
      // how close this slot is to the front, 1 at the front and 0 one place away
      let off = (((i - pos) % n) + n) % n;
      if (off > n / 2) off -= n;
      const near = Math.max(0, 1 - Math.abs(off));
      sl.lit += (near - sl.lit) * Math.min(1, dt * 6);

      // the front machine turns slowly to show every side; the others settle back to face forward
      if (near > 0.6 && !reduce && !down) sl.yaw += dt * 0.32;
      else {
        const rest = BASE_YAW + Math.round((sl.yaw - BASE_YAW) / (Math.PI * 2)) * Math.PI * 2;
        sl.yaw += (rest - sl.yaw) * Math.min(1, dt * 3);
      }
      sl.holder.rotation.y = sl.yaw;

      // machines rise out of their plinths one after another the first time the showroom is seen
      const k = Math.max(0, Math.min(1, intro * (1 + n * 0.12) - Math.abs(off) * 0.12));
      const up = 1 - Math.pow(1 - k, 3);
      sl.holder.scale.setScalar(sl.s * (0.6 + 0.4 * up) * (1 + sl.lit * 0.06));
      sl.holder.position.y = 0.09 - (1 - up) * 0.5;
      sl.holder.visible = k > 0.02;

      (sl.glow.material as THREE.MeshBasicMaterial).opacity = sl.lit * (0.75 + Math.sin(clock * 2.4) * 0.2);
      (sl.halo.material as THREE.MeshBasicMaterial).opacity = sl.lit * 0.07;
      sl.halo.scale.setScalar(1 + ((clock * 0.35) % 1) * 0.25 * sl.lit);
      // every machine in the showroom is running, each a little out of step with the next
      tick(sl.model, sl.kind, clock + i * 0.37);
    });
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  return {
    /** Bring machine `i` to the front the short way round. */
    go(i: number) {
      let d = (((i - mod(target)) % n) + n) % n;
      if (d > n / 2) d -= n;
      target = Math.round(target) + d;
      announce();
    },
    /** Turn one place: 1 forward, -1 back. */
    turn(d: number) {
      target = Math.round(target) + d;
      announce();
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