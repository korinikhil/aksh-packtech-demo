import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildModel, type ModelKind } from "./models";

// A small photo studio: soft room lighting, one key light, a shadow-only floor.
export function createStage(canvas: HTMLCanvasElement, kind: ModelKind, opts: { still?: boolean; azimuth?: number; elevation?: number; shadow?: boolean; distance?: number; lift?: number; maxDpr?: number; rim?: boolean } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.still });
  renderer.setPixelRatio(opts.still ? 1 : Math.min(window.devicePixelRatio, opts.maxDpr ?? 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.85;

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3.5, 7, 4.5);
  key.castShadow = true;
  // The soft shadow is the most expensive thing in the picture: the shadow map is blurred on every frame.
  // On a phone the map is half the size with the blur scaled to match, so the shadow is just as soft and looks the same
  // on a small screen, at roughly an eighth of the blurring work. Larger screens keep the full-size map.
  const phone = !opts.still && window.innerWidth < 768;
  key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  key.shadow.radius = phone ? 8 : 16;
  key.shadow.blurSamples = phone ? 13 : 25;
  key.shadow.bias = -0.0004;
  const sc = key.shadow.camera as THREE.OrthographicCamera;
  sc.left = sc.bottom = -4;
  sc.right = sc.top = 4;
  sc.far = 20;
  scene.add(key);

  if (opts.rim) {
    // dark stage: a warm light from behind-left and a cool one from behind-right pick out the edges
    const warm = new THREE.DirectionalLight(0xff7a3d, 2.2);
    warm.position.set(-5, 3.5, -5);
    const cool = new THREE.DirectionalLight(0xbfd6ff, 3.6);
    cool.position.set(5.5, 5, -4);
    scene.add(warm, cool);
    scene.environmentIntensity = 0.6;
    key.intensity = 2.6;
  }

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: opts.rim ? 0.5 : 0.17 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  if (opts.shadow !== false) scene.add(floor);

  const model = buildModel(kind);
  const pivot = new THREE.Group();
  pivot.add(model);
  scene.add(pivot);

  // centre the model on the turntable and frame it
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const centre = bounds.getCenter(new THREE.Vector3());
  model.position.x -= centre.x;
  model.position.z -= centre.z;
  const radius = Math.hypot(size.x, size.y, size.z) / 2;

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  let az = opts.azimuth ?? 0.62;
  let el = opts.elevation ?? 0.3;
  let zoom = 1;
  let fit = 1;
  const aim = () => {
    const d = fit * zoom;
    const lift = size.y * (opts.lift ?? 0);
    camera.position.set(Math.sin(az) * Math.cos(el) * d, size.y / 2 + Math.sin(el) * d + lift, Math.cos(az) * Math.cos(el) * d);
    camera.lookAt(0, size.y / 2 + lift, 0);
  };
  const place = () => {
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
    camera.aspect = aspect;
    fit = (radius / Math.sin((camera.fov * Math.PI) / 360) / Math.min(1, aspect)) * 1.02 * (opts.distance ?? 1);
    aim();
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  };
  place();
  /** Move the camera round the machine: azimuth and elevation in radians, zoom 1 = whole machine in view. */
  const orbit = (azimuth: number, elevation: number, z = 1) => {
    az = azimuth;
    el = elevation;
    zoom = z;
    aim();
  };

  const render = () => renderer.render(scene, camera);
  const dispose = () => {
    renderer.dispose();
    pmrem.dispose();
  };
  return { renderer, scene, camera, model, pivot, size, radius, render, place, orbit, dispose };
}

const partsOf = new WeakMap<THREE.Object3D, Map<string, THREE.Object3D | undefined>>();
const ease = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};

/** Moves the working parts of a model. `s` is seconds since the page opened. Every machine has its own cycle. */
export function tick(model: THREE.Object3D, kind: ModelKind, s: number) {
  // parts are looked up once per model and remembered
  let found = partsOf.get(model);
  if (!found) partsOf.set(model, (found = new Map()));
  const part = (n: string) => {
    if (!found!.has(n)) found!.set(n, model.getObjectByName(n));
    return found!.get(n);
  };

  if (kind === "vffs") {
    const cycle = (s * 2) % 1; // two pouches a second
    const squeeze = Math.max(0, Math.sin(cycle * Math.PI * 2)) * 0.11;
    part("roll")!.rotation.z = -s * 1.4;
    part("jawL")!.position.x = -0.22 + squeeze;
    part("jawR")!.position.x = 0.22 - squeeze;
    // a pouch grows out of the jaws, falls, and lies down on the belt
    const drop = part("drop")!;
    const grow = Math.min(1, cycle / 0.3);
    const fall = Math.max(0, (cycle - 0.25) / 0.75);
    drop.scale.setScalar(0.35 + 0.65 * grow);
    drop.position.set(0.02 * fall, 0.97 - fall * fall * (0.97 - 0.655), 0);
    drop.rotation.x = -(Math.PI / 2) * Math.pow(fall, 1.5);
    for (let i = 0; i < 5; i++) {
      const r = part(`ride${i}`)!;
      if (i < 4) r.position.x = 0.02 + (i + cycle) * 0.42;
      else {
        // the last one tips off the end into the carton
        r.position.x = 1.7 + cycle * 0.36;
        r.position.y = 0.655 - cycle * cycle * 0.4;
        r.rotation.z = -cycle * 1.3;
      }
    }
  } else if (kind === "rotary") {
    // the carousel indexes one station at a time, then dwells while the nozzle dips in and fills
    const step = s * 0.9;
    const whole = Math.floor(step);
    const fr = step - whole;
    part("carousel")!.rotation.y = -((whole + ease(fr / 0.45)) * Math.PI) / 4;
    const nozzle = part("nozzle");
    if (nozzle) nozzle.position.y = 1.82 - (fr > 0.45 ? Math.sin(((fr - 0.45) / 0.55) * Math.PI) * 0.1 : 0);
  } else if (kind === "weigher") {
    // about once a second the computer picks four buckets whose weights add up, and they open together
    const beat = s * 1.15;
    const round = Math.floor(beat);
    const c = beat - round;
    const open = c < 0.4 ? Math.sin((c / 0.4) * Math.PI) : 0;
    for (let i = 0; i < 14; i++) {
      const gate = part(`gate${i}`);
      if (!gate) break;
      let chosen = false;
      for (let k = 0; k < 4; k++) if ((round * 5 + k * 3 + (k * k) % 2) % 14 === i) chosen = true;
      gate.rotation.x = chosen ? open * 0.75 : 0;
    }
    const feeder = part("feeder");
    if (feeder) feeder.position.y = 2.24 + Math.sin(s * 46) * 0.004; // the top cone shakes product outwards
    const dose = part("dose");
    if (dose) {
      const f = (c - 0.28) / 0.55;
      dose.visible = f > 0 && f < 1;
      dose.position.y = 0.66 - f * f * 0.5;
      dose.rotation.y = s * 5;
    }
  } else if (kind === "liquid") {
    // bottles move up one place, stop, the nozzles dip in and every bottle under them gains a sixth
    const step = s * 0.75;
    const whole = Math.floor(step);
    const fr = step - whole;
    const moved = ease(fr / 0.3);
    const dwell = fr > 0.3 ? (fr - 0.3) / 0.7 : 0;
    const dip = Math.max(0, Math.min(1, dwell * 7, (1 - dwell) * 7));
    const man = part("manifold");
    if (man) man.position.y = -dip * 0.07;
    for (let i = 0; i < 6; i++) {
      const jet = part(`jet${i}`);
      if (jet) jet.visible = dwell > 0.14 && dwell < 0.86;
    }
    for (let i = 0; i < 11; i++) {
      const b = part(`bottle${i}`);
      if (!b) break;
      const at = (((i + whole) % 11) + 11) % 11; // the place it is leaving
      const x = at + moved; // 0 to 11 along the belt
      const stop = at + 1; // the place it stops at
      b.position.x = -1.1 + x * 0.2;
      b.scale.setScalar(Math.max(0.001, Math.min(1, x * 3, (10.6 - x) * 3)));
      const level = stop < 3 ? 0 : stop <= 8 ? (stop - 3 + dwell) / 6 : 1; // six stops under the nozzles
      const juice = b.children[0];
      juice.visible = level > 0.02;
      juice.scale.y = Math.max(0.02, level);
      juice.position.y = 0.01 + 0.075 * level;
    }
  } else if (kind === "cartoner") {
    // the head fetches a layer of pouches from the shelf, carries it over and lowers it into the carton
    const c = (s * 0.32) % 1;
    const picker = part("picker");
    if (picker) {
      const x = c < 0.2 ? -0.44 * ease(c / 0.2) : c < 0.32 ? -0.44 : c < 0.5 ? -0.44 * (1 - ease((c - 0.32) / 0.18)) : 0;
      const pick = c > 0.2 && c < 0.32 ? Math.sin(((c - 0.2) / 0.12) * Math.PI) * 0.13 : 0;
      const lower = c < 0.5 ? 0 : c < 0.64 ? ease((c - 0.5) / 0.14) : c < 0.72 ? 1 : c < 0.86 ? 1 - ease((c - 0.72) / 0.14) : 0;
      picker.position.set(x, -pick - lower * 0.3, 0);
      part("load")!.visible = c > 0.26 && c < 0.68;
    }
    // a finished carton rides away on the belt each cycle
    const out = part("boxOut");
    if (out) {
      out.position.x = 0.5 + c * 1.05;
      out.scale.setScalar(Math.max(0.001, Math.min(1, c * 7, (1 - c) * 7)));
    }
    const box = part("boxOpen");
    if (box) box.scale.y = 1 - (c > 0.64 && c < 0.74 ? Math.sin(((c - 0.64) / 0.1) * Math.PI) * 0.05 : 0);
  } else if (kind === "checkweigher") {
    // pouches ride across the scale; every fifth one is off weight and gets pushed into the bin
    let push = 0;
    for (let i = 0; i < 4; i++) {
      const p = part(`cw${i}`);
      if (!p) break;
      const u = s * 0.42 + i / 4;
      const serial = Math.floor(u) * 4 + i;
      const f = u - Math.floor(u);
      const x = -1.3 + f * 2.6;
      const reject = serial % 5 === 2;
      const t = reject ? Math.max(0, (x - 0.72) / 0.22) : 0;
      p.position.set(reject ? Math.min(x, 0.72 + Math.min(t, 1) * 0.14) : x, 0.915 - Math.max(0, t - 0.75) * 1.1, Math.min(t, 1.6) * 0.34);
      p.rotation.set(-Math.PI / 2 - Math.max(0, t - 0.75) * 1.4, 0, 0);
      p.scale.setScalar(Math.max(0.001, reject ? Math.min(1, f * 10, (1.7 - t) * 4) : Math.min(1, f * 10, (1 - f) * 10)));
      if (reject && t > 0 && t < 1.2) push = Math.max(push, Math.min(1, t * 2.5, (1.2 - t) * 4));
    }
    const pusher = part("pusher");
    if (pusher) pusher.position.z = -0.16 + push * 0.2;
  }
}