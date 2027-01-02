import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import gsap from "gsap";
import { createStage, tick } from "./stage";
import { LOGO_BOX, LOGO_PATH } from "./logo";
import { company } from "./site";

// The hero's working packing line, in real-time 3D.
//  - the machine drops pouches; every tenth pouch fills a carton
//  - a full carton moves aside, closes its flaps, is taped and stacked on a pallet: one, one beside it, then on top
//  - click the hopper to see product flowing inside, the touch screen to change speed, a pouch to pick it up
export type Mode = "run" | "inside" | "screen" | "inspect";
export type Stats = { packed: number; inBox: number; cartons: number };
export type Hooks = {
  /** Called every frame for each label: where its part of the machine is on screen. */
  place: (id: AnchorId, x: number, y: number, show: boolean) => void;
  stats: (s: Stats) => void;
  mode: (m: Mode) => void;
  /** Which stage of the fill is happening now (2, 3 or 4), for the "inside" view. */
  step: (n: number) => void;
};
export type AnchorId = "hopper" | "screen" | "pouch" | "carton";

export const PER_CARTON = 10;
export const SPEED = { min: 40, max: 180, step: 20, start: 120 };

const PRODUCT = { name: "Masala Sev", line: "Crisp gram-flour namkeen", weight: "200 g" };
const FONT = '"Geist Variable", Arial, sans-serif';

function drawLogo(c: CanvasRenderingContext2D, x: number, y: number, size: number, colour: string) {
  c.save();
  c.translate(x, y);
  c.scale(size / LOGO_BOX, size / LOGO_BOX);
  c.fillStyle = colour;
  c.fill(new Path2D(LOGO_PATH), "evenodd");
  c.restore();
}
function sheet(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const tex = new THREE.CanvasTexture(el);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** What is printed on the front of a pouch. */
function printFront() {
  return sheet(600, 704, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 704);
    g.addColorStop(0, "#ff7a3d");
    g.addColorStop(1, "#e23c06");
    c.fillStyle = g;
    c.fillRect(0, 0, 600, 704);
    c.fillStyle = "rgba(10,18,48,0.9)";
    c.fillRect(0, 0, 600, 150);
    drawLogo(c, 40, 28, 94, "#fff");
    c.fillStyle = "#fff";
    c.font = `600 44px ${FONT}`;
    c.fillText(company.name, 152, 92);
    // vegetarian mark
    c.strokeStyle = "#17a34a";
    c.lineWidth = 6;
    c.strokeRect(508, 44, 56, 56);
    c.fillStyle = "#17a34a";
    c.beginPath();
    c.arc(536, 72, 15, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#fff8ec";
    c.font = `700 104px ${FONT}`;
    c.fillText(PRODUCT.name.split(" ")[0], 40, 300);
    c.fillText(PRODUCT.name.split(" ")[1] ?? "", 40, 404);
    c.font = `400 34px ${FONT}`;
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.fillText(PRODUCT.line, 42, 462);
    // a window showing the product
    c.fillStyle = "#f2b430";
    c.beginPath();
    c.ellipse(430, 560, 120, 86, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#d9941a";
    for (let i = 0; i < 46; i++) c.fillRect(330 + ((i * 53) % 200), 500 + ((i * 37) % 120), 34, 7);
    c.fillStyle = "#0a1230";
    c.beginPath();
    c.roundRect(40, 590, 230, 70, 35);
    c.fill();
    c.fillStyle = "#fff";
    c.font = `600 36px ${FONT}`;
    c.fillText(`Net wt. ${PRODUCT.weight}`, 62, 637);
  });
}
/** The back of a pouch: ingredients, nutrition, batch and date, bar code. */
function printBack(no: number, speed: number) {
  return sheet(600, 704, (c) => {
    c.fillStyle = "#fff8ec";
    c.fillRect(0, 0, 600, 704);
    c.fillStyle = "#0a1230";
    drawLogo(c, 36, 30, 64, "#0a1230");
    c.font = `600 30px ${FONT}`;
    c.fillText(`${PRODUCT.name}, ${PRODUCT.weight}`, 116, 72);
    c.font = `400 22px ${FONT}`;
    c.fillStyle = "#3a4468";
    ["Ingredients: gram flour, edible vegetable oil,", "rice flour, spices and condiments, iodised salt.", "Contains no added colour or preservative."].forEach((l, i) => c.fillText(l, 36, 138 + i * 30));
    // nutrition table
    c.strokeStyle = "#0a1230";
    c.lineWidth = 2;
    c.strokeRect(36, 236, 528, 196);
    c.fillStyle = "#0a1230";
    c.font = `600 22px ${FONT}`;
    c.fillText("Nutrition, per 100 g", 50, 266);
    c.font = `400 21px ${FONT}`;
    [["Energy", "540 kcal"], ["Protein", "14 g"], ["Carbohydrate", "48 g"], ["Fat", "33 g"]].forEach(([k, v], i) => {
      c.beginPath();
      c.moveTo(36, 282 + i * 37);
      c.lineTo(564, 282 + i * 37);
      c.stroke();
      c.fillText(k, 50, 309 + i * 37);
      c.fillText(v, 440, 309 + i * 37);
    });
    const d = new Date();
    const date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
    c.font = `600 23px ${FONT}`;
    c.fillText(`Batch A-${String(Math.max(no, 1)).padStart(4, "0")}`, 36, 480);
    c.fillText(`Packed on ${date}`, 36, 514);
    c.font = `400 21px ${FONT}`;
    c.fillStyle = "#3a4468";
    c.fillText(`Packed on the AP-V240 at ${speed} pouches a minute`, 36, 548);
    c.fillText("Best before 4 months from packing", 36, 578);
    // bar code
    c.fillStyle = "#0a1230";
    let x = 330;
    for (let i = 0; i < 44; i++) {
      const w = 2 + ((i * 7 + no) % 4);
      if (i % 2 === 0) c.fillRect(x, 606, w, 70);
      x += w;
    }
    c.font = `400 18px ${FONT}`;
    c.fillText(`8 90${String(1000 + (no % 9000))} 0${String(10000 + ((no * 7) % 90000))}`, 36, 660);
  });
}

export function createHeroScene(canvas: HTMLCanvasElement, host: HTMLElement, hooks: Hooks) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = () => window.innerWidth < 768;
  const stage = createStage(canvas, "vffs", { azimuth: -0.55, elevation: 0.16, rim: true, distance: phone() ? 1.02 : 1.2, maxDpr: phone() ? 1.5 : 2 });
  const { scene, camera, model } = stage;
  scene.add(camera); // so things can be held in front of the lens
  const tweens: gsap.core.Animation[] = [];
  const to = (target: object, vars: gsap.TweenVars) => {
    const t = gsap.to(target, vars);
    tweens.push(t);
    return t;
  };

  // ---------- depth cues ----------
  const fog = new THREE.Fog(0x0a1230, 9, 26);
  scene.fog = fog;
  const grid = new THREE.GridHelper(40, 60, 0x7ea6ff, 0x7ea6ff);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.16;
  grid.position.y = 0.002;
  scene.add(grid);

  // ---------- find the parts of the model we work with ----------
  const part = (n: string) => model.getObjectByName(n)!;
  let accent: THREE.Material | null = null;
  let screenMesh: THREE.Mesh | null = null;
  const column: { mesh: THREE.Mesh; solid: THREE.Material }[] = []; // hopper and forming tube
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const name = (m.material as THREE.Material).name;
    if (name === "accent" && !accent) accent = m.material as THREE.Material;
    if (name === "screen") screenMesh = m;
    const onAxis = m.parent === model && Math.abs(m.position.x) < 0.01 && Math.abs(m.position.z) < 0.01 && m.position.y > 1.5 && m.geometry.type === "CylinderGeometry";
    if (name === "hopper" || onAxis) column.push({ mesh: m, solid: m.material as THREE.Material });
  });
  // one product is running, so every pouch is the same colour
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && ["pack2", "pack3"].includes((m.material as THREE.Material).name)) m.material = accent!;
  });
  // the model's own open carton is replaced by cartons that fill, close and stack
  const oldCrate = model.children.find((c) => c.type === "Group" && !c.name && Math.abs(c.position.x - 2.08) < 0.02 && Math.abs(c.position.y) < 0.01);
  if (oldCrate) oldCrate.visible = false;

  // the machine mirrored in the polished floor
  const mirror = model.clone(true);
  mirror.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = (m.material as THREE.Material).clone();
    mat.transparent = true;
    mat.opacity = 0.08;
    mat.depthWrite = false;
    mat.side = THREE.DoubleSide;
    mat.forceSinglePass = true; // drawn once, not twice: at this faintness the result is the same, with half the draw calls
    m.material = mat;
    m.castShadow = m.receiveShadow = false;
  });
  const mirrorRoot = new THREE.Group();
  mirrorRoot.scale.y = -1;
  mirrorRoot.add(mirror);
  scene.add(mirrorRoot);

  // every part: where it sits, and which way it flies in from as the machine assembles
  const middle = new THREE.Vector3(0, stage.size.y / 2, 0);
  const collect = (root: THREE.Object3D) =>
    root.children.map((c) => {
      const away = new THREE.Box3().setFromObject(c).getCenter(new THREE.Vector3());
      away.y = Math.abs(away.y);
      away.sub(middle);
      return { c, home: c.position.clone(), turn: c.rotation.clone(), scale: c.scale.clone(), away };
    });
  const parts = collect(model);
  const mirrorParts = collect(mirror);
  parts.forEach((p, i) => mirrorParts[i].away.copy(p.away));

  // ---------- the touch screen shows the live speed ----------
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 320;
  screenCanvas.height = 224;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const drawScreen = (speed: number, running: boolean) => {
    const c = screenCanvas.getContext("2d")!;
    c.fillStyle = "#0b1638";
    c.fillRect(0, 0, 320, 224);
    c.fillStyle = running ? "#22c55e" : "#ef4444";
    c.fillRect(0, 0, 320, 40);
    c.fillStyle = "#fff";
    c.font = `600 24px ${FONT}`;
    c.fillText(running ? "RUNNING" : "STOPPED", 16, 28);
    c.font = `700 104px ${FONT}`;
    c.fillText(String(speed), 16, 150);
    c.font = `400 26px ${FONT}`;
    c.fillStyle = "#9db4ff";
    c.fillText("pouches / min", 16, 196);
    screenTex.needsUpdate = true;
  };
  if (screenMesh) (screenMesh as THREE.Mesh).material = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
  const panelGroup = screenMesh ? (screenMesh as THREE.Mesh).parent : null;

  // ---------- product inside the hopper and tube (seen in the "inside" view) ----------
  const ghost = new THREE.MeshPhysicalMaterial({ color: 0xcfd8e6, metalness: 0.2, roughness: 0.15, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const GRAINS = 260;
  const PILE = 150;
  const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(0.013, 6, 5), new THREE.MeshStandardMaterial({ color: 0xf2b430, roughness: 0.65 }), GRAINS);
  grains.visible = false;
  grains.frustumCulled = false;
  model.add(grains);
  const seeds = Array.from({ length: GRAINS }, (_, i) => {
    const r = Math.sqrt(Math.random());
    return { a: Math.random() * Math.PI * 2, r, y: Math.random(), o: (i - PILE) / (GRAINS - PILE) };
  });
  const dummy = new THREE.Object3D();
  const placeGrains = (clock: number) => {
    const phase = (clock * 2) % 1;
    seeds.forEach((s, i) => {
      if (i < PILE) {
        // resting in the hopper, shuffling a little as product is drawn off
        const y = 2.6 + s.y * 0.34;
        const rad = (0.1 + ((y - 2.55) / 0.56) * 0.33) * s.r * 0.9;
        dummy.position.set(Math.cos(s.a) * rad, y - ((phase + s.y) % 1) * 0.02, Math.sin(s.a) * rad);
        dummy.scale.setScalar(1);
      } else {
        // one weighed dose falling down the forming tube
        const u = (phase - s.o * 0.3) / 0.5;
        dummy.position.set(Math.cos(s.a) * s.r * 0.06, 2.56 - u * 1.52, Math.sin(s.a) * s.r * 0.06);
        dummy.scale.setScalar(u > 0 && u < 1 ? 1 : 0);
      }
      dummy.updateMatrix();
      grains.setMatrixAt(i, dummy.matrix);
    });
    grains.instanceMatrix.needsUpdate = true;
  };

  // ---------- cartons and the pallet ----------
  const W = 0.52;
  const H = 0.34;
  const D = 0.44;
  const T = 0.012;
  const kraft = new THREE.MeshStandardMaterial({ color: 0xc9a273, roughness: 0.9 });
  const kraftIn = new THREE.MeshStandardMaterial({ color: 0xb58d5e, roughness: 0.95 });
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0xefe6cf, roughness: 0.35 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x9a7448, roughness: 0.85 });
  const cartonPrint = sheet(512, 320, (c) => {
    c.fillStyle = "#c9a273";
    c.fillRect(0, 0, 512, 320);
    drawLogo(c, 36, 60, 150, "#4a3418");
    c.fillStyle = "#4a3418";
    c.font = `700 44px ${FONT}`;
    c.fillText(company.name, 204, 126);
    c.font = `400 30px ${FONT}`;
    c.fillText(PRODUCT.name, 206, 172);
    c.fillText(`${PER_CARTON} × ${PRODUCT.weight}`, 206, 212);
    c.strokeStyle = "#4a3418";
    c.lineWidth = 4;
    c.strokeRect(16, 16, 480, 288);
  });
  const printMat = new THREE.MeshStandardMaterial({ map: cartonPrint, roughness: 0.9 });
  const pouchGeo = new RoundedBoxGeometry(0.17, 0.2, 0.05, 3, 0.02);
  const line = new THREE.Group(); // everything after the belt, in the machine's own coordinates
  line.visible = false;
  model.add(line);

  type Carton = { g: THREE.Group; majors: THREE.Group[]; minors: THREE.Group[]; tape: THREE.Mesh; pile: THREE.Group; n: number };
  const solid = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const makeCarton = (): Carton => {
    const g = new THREE.Group();
    solid(new THREE.BoxGeometry(W, T, D), kraftIn, g, 0, T / 2, 0);
    solid(new THREE.BoxGeometry(W, H, T), kraft, g, 0, H / 2, D / 2 - T / 2);
    solid(new THREE.BoxGeometry(W, H, T), kraft, g, 0, H / 2, -D / 2 + T / 2);
    solid(new THREE.BoxGeometry(T, H, D), kraft, g, W / 2 - T / 2, H / 2, 0);
    solid(new THREE.BoxGeometry(T, H, D), kraft, g, -W / 2 + T / 2, H / 2, 0);
    solid(new THREE.PlaneGeometry(W * 0.86, H * 0.78), printMat, g, 0, H / 2, D / 2 + 0.001);
    solid(new THREE.PlaneGeometry(D * 0.9, H * 0.66), printMat, g, -W / 2 - 0.001, H / 2, 0).rotation.y = -Math.PI / 2;
    const majors = [1, -1].map((s) => {
      const hinge = new THREE.Group();
      hinge.position.set(0, H, (s * D) / 2);
      solid(new THREE.BoxGeometry(W, T * 0.7, D / 2), kraft, hinge, 0, T * 0.9, (-s * D) / 4);
      hinge.rotation.x = s * 2.05; // open
      hinge.userData.open = s * 2.05;
      g.add(hinge);
      return hinge;
    });
    const minors = [1, -1].map((s) => {
      const hinge = new THREE.Group();
      hinge.position.set((s * W) / 2, H, 0);
      solid(new THREE.BoxGeometry(0.2, T * 0.7, D), kraft, hinge, -s * 0.1, 0, 0);
      hinge.rotation.z = -s * 2.05;
      g.add(hinge);
      return hinge;
    });
    const tape = solid(new THREE.BoxGeometry(W + 0.012, 0.004, 0.075), tapeMat, g, 0, H + T * 1.6, 0);
    tape.scale.x = 0.001;
    tape.visible = false;
    const pile = new THREE.Group();
    g.add(pile);
    line.add(g);
    return { g, majors, minors, tape, pile, n: 0 };
  };

  const FILL = new THREE.Vector3(2.08, 0, 0);
  const STAGING = new THREE.Vector3(2.08, 0, 0.68);
  const PALLET = new THREE.Vector3(2.02, 0, 1.3);
  const slot = (i: number) => new THREE.Vector3(PALLET.x + (i % 2 ? 0.275 : -0.275), 0.11 + Math.floor(i / 2) * (H + T * 2.4), PALLET.z);
  const PER_PALLET = 6;
  const makePallet = () => {
    const g = new THREE.Group();
    solid(new THREE.BoxGeometry(1.2, 0.03, 0.56), wood, g, 0, 0.095, 0);
    [-0.5, 0, 0.5].forEach((x) => solid(new THREE.BoxGeometry(0.1, 0.08, 0.56), wood, g, x, 0.04, 0));
    g.position.copy(PALLET).setY(0);
    line.add(g);
    return g;
  };
  let pallet = makePallet();
  let stacked = 0;
  let current = makeCarton();
  current.g.position.copy(FILL);
  const stats: Stats = { packed: 0, inBox: 0, cartons: 0 };

  const sealAndStack = (full: Carton) => {
    const i = stacked++;
    const home = slot(i);
    const myPallet = pallet;
    const tl = gsap.timeline();
    tweens.push(tl);
    tl.to(full.g.position, { z: STAGING.z, duration: 0.4, ease: "power2.inOut" })
      .to(full.minors.map((h) => h.rotation), { z: 0, duration: 0.28, ease: "power2.out" })
      .to(full.majors.map((h) => h.rotation), { x: 0, duration: 0.3, ease: "power2.out" })
      .add(() => {
        full.tape.visible = true;
      })
      .to(full.tape.scale, { x: 1, duration: 0.22, ease: "none" })
      .add(() => {
        stats.cartons++;
        hooks.stats({ ...stats });
      })
      // lifted over and set down on the pallet
      .to(full.g.position, { y: home.y + 0.45, duration: 0.32, ease: "power2.out" })
      .to(full.g.position, { x: home.x, z: home.z, duration: 0.5, ease: "power2.inOut" })
      .to(full.g.position, { y: home.y, duration: 0.3, ease: "power2.in" })
      .add(() => {
        myPallet.attach(full.g);
        if (i + 1 < PER_PALLET) return;
        // a full pallet is taken away and an empty one arrives
        stacked = 0;
        pallet = makePallet();
        pallet.position.x += 3;
        to(pallet.position, { x: PALLET.x, duration: 0.9, ease: "power3.out", delay: 0.5 });
        to(myPallet.position, {
          z: PALLET.z + 5,
          duration: 1.5,
          ease: "power2.in",
          delay: 0.25,
          onComplete: () => {
            line.remove(myPallet);
          },
        });
      });
  };
  const packOne = () => {
    stats.packed++;
    const k = current.n++;
    const p = solid(pouchGeo, accent!, current.pile, k % 2 ? 0.12 : -0.12, 0.045 + Math.floor(k / 2) * 0.052, (Math.random() - 0.5) * 0.05);
    p.rotation.set(-Math.PI / 2, 0, (Math.random() - 0.5) * 0.3);
    p.castShadow = false;
    stats.inBox = current.n;
    if (current.n >= PER_CARTON) {
      const full = current;
      current = makeCarton();
      current.g.position.copy(FILL).setZ(-0.8);
      to(current.g.position, { z: FILL.z, duration: 0.4, ease: "power2.inOut" });
      stats.inBox = 0;
      sealAndStack(full);
    }
    hooks.stats({ ...stats });
  };

  // ---------- a pouch held up to the camera ----------
  const held = new THREE.Group();
  held.visible = false;
  held.scale.setScalar(0.001);
  camera.add(held);
  const heldBody = new THREE.MeshStandardMaterial({ color: 0xe8410a, roughness: 0.35 });
  solid(new RoundedBoxGeometry(0.17, 0.2, 0.05, 5, 0.022), heldBody, held);
  solid(new THREE.BoxGeometry(0.17, 0.024, 0.008), heldBody, held, 0, 0.11, 0);
  solid(new THREE.BoxGeometry(0.17, 0.024, 0.008), heldBody, held, 0, -0.11, 0);
  const frontMat = new THREE.MeshStandardMaterial({ map: printFront(), roughness: 0.32 });
  const backMat = new THREE.MeshStandardMaterial({ roughness: 0.4 });
  solid(new THREE.PlaneGeometry(0.156, 0.183), frontMat, held, 0, 0, 0.0256);
  solid(new THREE.PlaneGeometry(0.156, 0.183), backMat, held, 0, 0, -0.0256).rotation.y = Math.PI;
  held.traverse((o) => {
    o.castShadow = o.receiveShadow = false;
  });
  const lamp = new THREE.PointLight(0xffffff, 0, 8, 1.6);
  lamp.position.set(0.6, 0.7, 0.2);
  camera.add(lamp);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x060b20, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  veil.position.z = -3.4;
  veil.visible = false;
  camera.add(veil);

  // ---------- state ----------
  const sim = { speed: SPEED.start, running: true, mode: "run" as Mode };
  const s = { px: 0, py: 0, drag: 0, scroll: 0, apart: reduce ? 0 : 1.5, inside: 0 };
  drawScreen(sim.speed, sim.running);

  const setMode = (m: Mode, tell = true) => {
    if (m === sim.mode) return;
    const was = sim.mode;
    sim.mode = m;
    // the hopper and tube turn to glass while we look inside
    const see = m === "inside";
    column.forEach((c) => (c.mesh.material = see ? ghost : c.solid));
    grains.visible = see;
    if (m === "inspect") {
      backMat.map?.dispose();
      backMat.map = printBack(stats.packed, sim.speed);
      backMat.needsUpdate = true;
      held.visible = veil.visible = true;
      held.rotation.set(0.1, -0.5, 0);
      held.position.set(0, phone() ? 0.02 : -0.04, -2.5);
      const big = phone() ? 1.75 : 2.7;
      to(held.scale, { x: big, y: big, z: big, duration: 0.7, ease: "back.out(1.6)" });
      to(held.rotation, { y: 0.35, duration: 1.1, ease: "power3.out" });
      to(veil.material, { opacity: 0.74, duration: 0.5 });
      to(lamp, { intensity: 9, duration: 0.5 });
    } else if (was === "inspect") {
      to(held.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.35, ease: "power2.in", onComplete: () => void (held.visible = false) });
      to(veil.material, { opacity: 0, duration: 0.4, onComplete: () => void (veil.visible = false) });
      to(lamp, { intensity: 0, duration: 0.4 });
    }
    if (tell) hooks.mode(m);
  };

  // ---------- pointer: lean, drag, and click on parts ----------
  let down = false;
  let lx = 0;
  let travelled = 0;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const within = (o: THREE.Object3D | null, test: (x: THREE.Object3D) => boolean) => {
    for (let x = o; x; x = x.parent) if (test(x)) return true;
    return false;
  };
  const click = (e: PointerEvent) => {
    if (sim.mode === "inspect" || s.apart > 0.05) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(model, true).find((h) => h.object.visible && h.object !== grains);
    if (!hit) return;
    const o = hit.object;
    if (within(o, (x) => /^(ride\d|drop)$/.test(x.name)) || within(o, (x) => x === line) && (o as THREE.Mesh).geometry === pouchGeo) setMode("inspect");
    else if (column.some((c) => c.mesh === o)) setMode(sim.mode === "inside" ? "run" : "inside");
    else if (panelGroup && within(o, (x) => x === panelGroup)) setMode(sim.mode === "screen" ? "run" : "screen");
  };
  const onDown = (e: PointerEvent) => {
    down = true;
    lx = e.clientX;
    travelled = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse") {
      s.px = e.clientX / window.innerWidth - 0.5;
      s.py = e.clientY / window.innerHeight - 0.5;
    }
    if (!down) return;
    const dx = e.clientX - lx;
    travelled += Math.abs(dx);
    lx = e.clientX;
    if (sim.mode === "inspect") held.rotation.y += (dx / canvas.clientWidth) * 6; // turn the pouch over
    else s.drag -= (dx / canvas.clientWidth) * 4;
  };
  const onUp = (e: PointerEvent) => {
    if (down && travelled < 6) click(e);
    down = false;
  };
  const onScroll = () => (s.scroll = Math.max(0, Math.min(1, window.scrollY / Math.max(1, host.offsetHeight))));
  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Where the picture sits in the frame, as a share of its width and height (positive x moves it left, positive y moves it up).
  // On a phone the panels open at the bottom of the screen, so the machine is lifted clear of them.
  const shiftFor = (m: Mode): [number, number] => {
    if (phone()) return m === "run" ? [0.16, -0.02] : m === "inspect" ? [0, 0.12] : [0.02, 0.21];
    return m === "run" || m === "inspect" ? [-0.05, 0.07] : [-0.15, 0.05];
  };
  const shift = { x: shiftFor("run")[0], y: shiftFor("run")[1] };
  const frame = () => {
    stage.place();
    const far = camera.position.length();
    fog.near = far + stage.radius * 1.6;
    fog.far = far + stage.radius * 7;
  };
  frame();
  window.addEventListener("resize", frame);

  if (!reduce) to(s, { apart: 0, duration: 2.4, ease: "expo.out", delay: 0.25 });

  let visible = true;
  const vis = new IntersectionObserver((e) => (visible = e[0].isIntersecting));
  vis.observe(canvas);

  const anchors: Record<AnchorId, THREE.Vector3> = {
    hopper: new THREE.Vector3(0, 2.95, 0.2),
    screen: new THREE.Vector3(0.66, 1.9, 0.7),
    pouch: new THREE.Vector3(0.9, 0.72, 0.1),
    carton: new THREE.Vector3(),
  };
  const now = { az: -2.1, el: 0.5, zoom: 1.5, ty: stage.size.y / 2 };
  const v = new THREE.Vector3();
  let raf = 0;
  let last = 0;
  let clock = 0;
  let cycles = 0;
  let step = 0;

  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    const dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    const assembled = s.apart < 0.02;
    if (sim.running && !reduce && assembled) clock += dt * (sim.speed / 120);
    line.visible = assembled;

    // where the camera wants to be for this view
    let az = -0.55 + s.px * 0.5 + s.drag + s.scroll * 1.7 + (reduce ? 0 : Math.sin(t / 2900) * 0.06);
    let el = 0.16 - s.py * 0.16 + s.scroll * 0.3;
    let zoom = 1 - s.scroll * 0.22;
    let ty = stage.size.y / 2;
    if (sim.mode === "inside") {
      az = -0.28 + s.px * 0.2 + s.drag;
      el = 0.1;
      zoom = phone() ? 0.78 : 0.6;
      ty = 2.02;
    } else if (sim.mode === "screen") {
      az = 0.3 + s.px * 0.15 + s.drag;
      el = 0.12;
      zoom = phone() ? 0.8 : 0.66;
      ty = 1.75;
    }
    const k = 1 - Math.pow(0.0015, dt);
    now.az += (az - now.az) * k;
    now.el += (el - now.el) * k;
    now.zoom += (zoom - now.zoom) * k;
    now.ty += (ty - now.ty) * k;
    stage.orbit(now.az, Math.max(0.02, now.el), now.zoom * (1 + s.apart * 0.12));
    const [sx, sy] = shiftFor(sim.mode);
    shift.x += (sx - shift.x) * k;
    shift.y += (sy - shift.y) * k;
    camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, canvas.clientWidth * shift.x, canvas.clientHeight * shift.y, canvas.clientWidth, canvas.clientHeight);
    const rise = now.ty - stage.size.y / 2;
    camera.position.y += rise;
    camera.lookAt(0, now.ty, 0);

    // parts: back to their place, run the mechanism, then spread them while the machine assembles
    for (const list of [parts, mirrorParts])
      for (const p of list) {
        p.c.position.copy(p.home);
        p.c.rotation.copy(p.turn);
        p.c.scale.copy(p.scale);
      }
    tick(model, "vffs", clock);
    tick(mirror, "vffs", clock);
    if (s.apart > 0.002) for (const list of [parts, mirrorParts]) for (const p of list) p.c.position.addScaledVector(p.away, s.apart * 0.9);
    if (grains.visible) placeGrains(clock);

    // one pouch reaches the carton at the end of every cycle
    const done = Math.floor(clock * 2);
    while (cycles < done) {
      cycles++;
      if (cycles > 4) packOne(); // the first few are still on their way down the belt
    }
    if (sim.mode === "inside") {
      const phase = (clock * 2) % 1;
      const st = phase < 0.5 ? 2 : phase < 0.72 ? 3 : 4;
      if (st !== step) hooks.step((step = st));
    }

    stage.render();

    // labels follow their part of the machine
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    anchors.carton.set(current.g.position.x, H + 0.16, current.g.position.z + 0.2);
    (Object.keys(anchors) as AnchorId[]).forEach((id) => {
      v.copy(anchors[id]).add(model.position);
      v.project(camera);
      hooks.place(id, ((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h, assembled && s.scroll < 0.45 && v.z < 1 && sim.mode !== "inspect");
    });
  };
  raf = requestAnimationFrame(loop);

  return {
    setMode: (m: Mode) => setMode(m, false),
    setSpeed(n: number) {
      sim.speed = Math.max(SPEED.min, Math.min(SPEED.max, n));
      drawScreen(sim.speed, sim.running);
    },
    setRunning(on: boolean) {
      sim.running = on;
      drawScreen(sim.speed, sim.running);
    },
    dispose() {
      cancelAnimationFrame(raf);
      tweens.forEach((t) => t.kill());
      vis.disconnect();
      window.removeEventListener("resize", frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      [screenTex, cartonPrint, frontMat.map, backMat.map].forEach((x) => x?.dispose());
      stage.dispose();
    },
  };
}