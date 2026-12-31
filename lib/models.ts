import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// 3D models of every machine and pack, built from simple shapes.
// The same models are used for the live hero and for the still renders in /public/renders.

export type ModelKind =
  | "vffs"
  | "weigher"
  | "rotary"
  | "liquid"
  | "cartoner"
  | "checkweigher"
  | "p-pillow"
  | "p-standup"
  | "p-bottle"
  | "p-jar"
  | "p-carton"
  | "p-can"
  | "p-sachet"
  | "p-bag";

export const ACCENT = 0xea3a00;

const M = {
  steel: new THREE.MeshStandardMaterial({ color: 0xdfe3e7, metalness: 1, roughness: 0.3 }),
  brushed: new THREE.MeshStandardMaterial({ color: 0xb9c0c7, metalness: 1, roughness: 0.48 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2a2e33, metalness: 0.6, roughness: 0.5 }),
  paint: new THREE.MeshStandardMaterial({ color: 0xf3f3f1, metalness: 0.05, roughness: 0.42 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x17191c, metalness: 0, roughness: 0.85 }),
  accent: new THREE.MeshStandardMaterial({ color: ACCENT, metalness: 0.05, roughness: 0.45 }),
  kraft: new THREE.MeshStandardMaterial({ color: 0xc9a273, metalness: 0, roughness: 0.9 }),
  cream: new THREE.MeshStandardMaterial({ color: 0xf6f1e7, metalness: 0, roughness: 0.6 }),
  screen: new THREE.MeshStandardMaterial({ color: 0x0c1220, metalness: 0.2, roughness: 0.15, emissive: 0x16357a, emissiveIntensity: 0.55 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xdfeaf2, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }),
  liquid: new THREE.MeshStandardMaterial({ color: 0xf2a61b, metalness: 0, roughness: 0.25 }),
  livery: new THREE.MeshStandardMaterial({ color: 0x1f4e8c, metalness: 0.1, roughness: 0.4 }),
  red: new THREE.MeshStandardMaterial({ color: 0xd6202a, metalness: 0, roughness: 0.4 }),
  amber: new THREE.MeshStandardMaterial({ color: 0xf5a80a, metalness: 0, roughness: 0.4 }),
  green: new THREE.MeshStandardMaterial({ color: 0x1fa35a, metalness: 0, roughness: 0.4 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xf6c90e, metalness: 0, roughness: 0.5 }),
  pack2: new THREE.MeshStandardMaterial({ color: 0xf2b705, metalness: 0, roughness: 0.4 }),
  pack3: new THREE.MeshStandardMaterial({ color: 0x1f9d63, metalness: 0, roughness: 0.4 }),
  hopper: new THREE.MeshStandardMaterial({ color: 0xdfe3e7, metalness: 1, roughness: 0.3, side: THREE.DoubleSide }),
};
Object.entries(M).forEach(([k, m]) => (m.name = k));
const packMats = [M.accent, M.pack2, M.pack3];

type Mat = THREE.Material;

function add(g: THREE.Object3D, mesh: THREE.Mesh, x = 0, y = 0, z = 0) {
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}
const box = (g: THREE.Object3D, w: number, h: number, d: number, m: Mat, x = 0, y = 0, z = 0, r = 0.012) =>
  add(g, new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m), x, y, z);
const cyl = (g: THREE.Object3D, rt: number, rb: number, h: number, m: Mat, x = 0, y = 0, z = 0, open = false) =>
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 48, 1, open), m), x, y, z);

function feet(g: THREE.Object3D, pts: [number, number][]) {
  pts.forEach(([x, z]) => {
    cyl(g, 0.022, 0.022, 0.08, M.steel, x, 0.05, z);
    cyl(g, 0.05, 0.055, 0.02, M.rubber, x, 0.01, z);
  });
}

function panel(g: THREE.Object3D, x: number, y: number, z: number, ry = 0) {
  const p = new THREE.Group();
  box(p, 0.34, 0.44, 0.06, M.paint, 0, 0, 0, 0.02);
  box(p, 0.27, 0.19, 0.012, M.screen, 0, 0.09, 0.031, 0.004);
  cyl(p, 0.022, 0.022, 0.02, M.accent, -0.09, -0.11, 0.035).rotation.x = Math.PI / 2;
  cyl(p, 0.018, 0.018, 0.02, M.dark, 0, -0.11, 0.035).rotation.x = Math.PI / 2;
  cyl(p, 0.018, 0.018, 0.02, M.dark, 0.08, -0.11, 0.035).rotation.x = Math.PI / 2;
  p.position.set(x, y, z);
  p.rotation.y = ry;
  g.add(p);
  return p;
}

/** Red, amber, green signal tower. */
function stackLight(g: THREE.Object3D, x: number, y: number, z: number) {
  cyl(g, 0.012, 0.012, 0.22, M.steel, x, y + 0.11, z);
  [M.green, M.amber, M.red].forEach((m, i) => cyl(g, 0.032, 0.032, 0.05, m, x, y + 0.25 + i * 0.054, z));
  cyl(g, 0.034, 0.034, 0.012, M.dark, x, y + 0.412, z);
}

/** Emergency stop: red mushroom on a yellow plate. */
function estop(g: THREE.Object3D, x: number, y: number, z: number) {
  box(g, 0.09, 0.09, 0.012, M.yellow, x, y, z, 0.004);
  cyl(g, 0.03, 0.026, 0.03, M.red, x, y, z + 0.02).rotation.x = Math.PI / 2;
}

/** Gear motor that drives a belt. */
function motor(g: THREE.Object3D, x: number, y: number, z: number) {
  const m = new THREE.Group();
  box(m, 0.11, 0.11, 0.1, M.livery, 0, 0, 0, 0.015);
  cyl(m, 0.05, 0.05, 0.17, M.dark, 0, -0.13, 0);
  cyl(m, 0.053, 0.053, 0.02, M.livery, 0, -0.22, 0);
  m.position.set(x, y, z);
  g.add(m);
}

function nameplate(g: THREE.Object3D, x: number, y: number, z: number) {
  box(g, 0.2, 0.07, 0.006, M.dark, x, y, z, 0.002);
  box(g, 0.03, 0.03, 0.008, M.accent, x - 0.07, y, z, 0.006);
  box(g, 0.09, 0.012, 0.008, M.cream, x + 0.02, y, z, 0.002);
}

function handle(g: THREE.Object3D, x: number, y: number, z: number) {
  box(g, 0.018, 0.2, 0.018, M.steel, x, y, z + 0.02, 0.008);
  box(g, 0.018, 0.018, 0.03, M.steel, x, y + 0.085, z + 0.008, 0.004);
  box(g, 0.018, 0.018, 0.03, M.steel, x, y - 0.085, z + 0.008, 0.004);
}

/** A pillow pouch: a soft box with crimped seals top and bottom. */
export function pouch(scale = 1, mat: Mat = M.accent) {
  const g = new THREE.Group();
  const body = add(g, new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.2, 0.06, 5, 0.03), mat));
  body.scale.z = 0.9;
  box(g, 0.17, 0.022, 0.008, mat, 0, 0.108, 0, 0.003);
  box(g, 0.17, 0.022, 0.008, mat, 0, -0.108, 0, 0.003);
  box(g, 0.09, 0.05, 0.002, M.cream, 0, 0.01, 0.028, 0.001);
  g.scale.setScalar(scale);
  return g;
}

function conveyor(g: THREE.Object3D, len: number, width: number, y: number, x = 0, z = 0, legs = true) {
  const c = new THREE.Group();
  box(c, len, 0.035, width, M.rubber, 0, 0, 0, 0.015);
  box(c, len, 0.07, 0.02, M.steel, 0, -0.01, width / 2 + 0.012, 0.006);
  box(c, len, 0.07, 0.02, M.steel, 0, -0.01, -width / 2 - 0.012, 0.006);
  [-len / 2, len / 2].forEach((ex) => (cyl(c, 0.034, 0.034, width + 0.05, M.brushed, ex, -0.004, 0).rotation.x = Math.PI / 2));
  if (legs) {
    const n = Math.max(2, Math.round(len / 0.9));
    for (let i = 0; i < n; i++) {
      const lx = -len / 2 + 0.14 + (i * (len - 0.28)) / (n - 1);
      [-1, 1].forEach((s) => {
        box(c, 0.04, y - 0.06, 0.04, M.steel, lx, -(y - 0.06) / 2 - 0.04, s * (width / 2 - 0.01), 0.006);
        cyl(c, 0.045, 0.05, 0.02, M.rubber, lx, -y + 0.01, s * (width / 2 - 0.01));
      });
      box(c, 0.03, 0.03, width, M.steel, lx, -y * 0.55, 0, 0.005);
    }
  }
  motor(c, len / 2 - 0.12, -0.06, -width / 2 - 0.09);
  [-1, 1].forEach((sd) => {
    box(c, len * 0.86, 0.012, 0.012, M.steel, 0, 0.1, sd * (width / 2 + 0.01), 0.005);
    for (let i = 0; i < 4; i++) cyl(c, 0.006, 0.006, 0.1, M.steel, -len * 0.4 + (i * len * 0.8) / 3, 0.05, sd * (width / 2 + 0.01));
  });
  c.position.set(x, y, z);
  g.add(c);
  return c;
}

function vffs() {
  const g = new THREE.Group();
  // open base frame
  [-0.46, 0.46].forEach((x) => [-0.36, 0.36].forEach((z) => box(g, 0.06, 2.42, 0.06, M.steel, x, 1.29, z, 0.01)));
  [-0.36, 0.36].forEach((z) => box(g, 0.92, 0.05, 0.05, M.steel, 0, 0.22, z, 0.01));
  [-0.46, 0.46].forEach((x) => box(g, 0.05, 0.05, 0.72, M.steel, x, 0.22, 0, 0.01));
  box(g, 1.0, 0.06, 0.8, M.brushed, 0, 1.02, 0, 0.012);
  box(g, 0.3, 0.07, 0.3, M.dark, 0, 1.02, 0, 0.01);
  box(g, 1.04, 0.05, 0.84, M.steel, 0, 2.5, 0, 0.012);
  // guards
  box(g, 0.86, 1.42, 0.012, M.glass, 0, 1.76, 0.37, 0.004);
  box(g, 0.012, 1.42, 0.66, M.glass, -0.46, 1.76, 0, 0.004);
  box(g, 0.012, 1.42, 0.66, M.glass, 0.46, 1.76, 0, 0.004);
  handle(g, 0.3, 1.7, 0.376);
  // electrical cabinet at the back, in the house colour
  box(g, 0.96, 2.2, 0.34, M.livery, 0, 1.3, -0.55, 0.025);
  box(g, 0.9, 0.012, 0.3, M.accent, 0, 2.2, -0.55, 0.004);
  nameplate(g, -0.25, 2.2, -0.375);
  stackLight(g, 0.38, 2.525, -0.3);
  // forming set
  cyl(g, 0.085, 0.085, 1.1, M.steel, 0, 1.72, 0);
  cyl(g, 0.2, 0.1, 0.16, M.steel, 0, 2.33, 0);
  cyl(g, 0.24, 0.24, 0.03, M.brushed, 0, 2.42, 0);
  [-0.15, 0.15].forEach((x) => {
    box(g, 0.06, 0.42, 0.1, M.rubber, x, 1.8, 0.02, 0.028);
    box(g, 0.1, 0.5, 0.06, M.dark, x * 1.6, 1.8, -0.05, 0.01);
  });
  const jawL = box(g, 0.2, 0.08, 0.3, M.brushed, -0.22, 1.13, 0, 0.012);
  const jawR = box(g, 0.2, 0.08, 0.3, M.brushed, 0.22, 1.13, 0, 0.012);
  jawL.name = "jawL";
  jawR.name = "jawR";
  [-0.4, 0.4].forEach((x) => (cyl(g, 0.03, 0.03, 0.16, M.steel, x * 0.92, 1.13, 0).rotation.z = Math.PI / 2));
  // hopper
  cyl(g, 0.46, 0.11, 0.56, M.steel, 0, 2.83, 0, true).material = M.hopper;
  add(g, new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.014, 12, 64), M.steel), 0, 3.11, 0).rotation.x = Math.PI / 2;
  cyl(g, 0.11, 0.11, 0.08, M.brushed, 0, 2.54, 0);
  // film roll behind the cabinet
  const roll = new THREE.Group();
  cyl(roll, 0.24, 0.24, 0.44, M.accent).rotation.x = Math.PI / 2;
  cyl(roll, 0.06, 0.06, 0.6, M.steel).rotation.x = Math.PI / 2;
  roll.position.set(0, 0.95, -1.0);
  roll.rotation.y = Math.PI / 2;
  roll.name = "roll";
  g.add(roll);
  [-0.32, 0.32].forEach((x) => box(g, 0.04, 0.04, 0.34, M.steel, x, 0.95, -0.86, 0.006));
  // control
  box(g, 0.04, 0.04, 0.3, M.steel, 0.5, 1.9, 0.5, 0.006);
  panel(g, 0.62, 1.86, 0.66, -0.35);
  estop(g, 0.49, 1.45, 0.392);
  // takeaway belt runs under the tower and out to the right
  conveyor(g, 2.3, 0.3, 0.6, 0.62, 0);
  const drop = pouch(1, M.accent);
  drop.position.set(0, 0.95, 0);
  drop.name = "drop";
  g.add(drop);
  const crate = carton(0.52, 0.34, 0.44, true);
  crate.position.set(2.08, 0, 0);
  g.add(crate);
  [0, 1, 2, 3, 4].forEach((i) => {
    const p = pouch(1, packMats[i % 3]);
    p.rotation.x = -Math.PI / 2;
    p.position.set(0.02 + i * 0.42, 0.655, 0);
    p.name = `ride${i}`;
    g.add(p);
  });
  feet(g, [[-0.46, -0.36], [0.46, -0.36], [-0.46, 0.36], [0.46, 0.36]]);
  return g;
}

function weigher() {
  const g = new THREE.Group();
  // platform
  [-0.8, 0.8].forEach((x) => [-0.8, 0.8].forEach((z) => box(g, 0.07, 1.5, 0.07, M.steel, x, 0.79, z, 0.01)));
  box(g, 1.75, 0.06, 1.75, M.brushed, 0, 1.55, 0, 0.012);
  [-0.8, 0.8].forEach((z) => box(g, 1.6, 0.04, 0.04, M.steel, 0, 0.5, z, 0.008));
  [-0.8, 0.8].forEach((x) => box(g, 0.04, 0.04, 1.6, M.steel, x, 0.5, 0, 0.008));
  // handrail on three sides
  [[-0.84, -0.84], [0.84, -0.84], [-0.84, 0.84], [0.84, 0.84], [0, -0.84], [-0.84, 0], [0.84, 0]].forEach(([x, z]) => cyl(g, 0.018, 0.018, 0.55, M.steel, x, 1.85, z));
  [[0, -0.84, 1.7, 0.03], [-0.84, 0, 0.03, 1.7], [0.84, 0, 0.03, 1.7]].forEach(([x, z, w, d]) => box(g, w, 0.03, d, M.steel, x, 2.12, z, 0.012));
  // chute below
  cyl(g, 0.62, 0.14, 0.62, M.steel, 0, 1.2, 0);
  cyl(g, 0.14, 0.14, 0.2, M.brushed, 0, 0.8, 0);
  // body
  cyl(g, 0.5, 0.5, 0.42, M.livery, 0, 1.92, 0);
  cyl(g, 0.52, 0.52, 0.03, M.steel, 0, 2.14, 0);
  // heads
  const N = 14;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const h = new THREE.Group();
    box(h, 0.1, 0.012, 0.26, M.steel, 0, 2.2, 0.38, 0.004);
    box(h, 0.105, 0.13, 0.11, M.steel, 0, 2.06, 0.6, 0.012);
    // the weigh bucket hangs from a hinge so it can swing open and let its portion go
    const gate = new THREE.Group();
    gate.name = `gate${i}`;
    gate.position.set(0, 1.955, 0.675);
    box(gate, 0.105, 0.15, 0.11, i % 3 === 0 ? M.accent : M.brushed, 0, -0.075, -0.055, 0.012);
    h.add(gate);
    h.rotation.y = a;
    g.add(h);
  }
  cyl(g, 0.03, 0.28, 0.12, M.steel, 0, 2.24, 0).name = "feeder";
  cyl(g, 0.2, 0.07, 0.24, M.steel, 0, 2.62, 0, true).material = M.hopper;
  // the weighed portion that drops out of the chute, and a carton underneath to catch it
  const dose = new THREE.Group();
  dose.name = "dose";
  [[0, 0, 0], [0.04, 0.03, 0.01], [-0.035, 0.02, 0.03], [0.01, 0.05, -0.035], [-0.02, -0.03, -0.02], [0.03, -0.02, 0.035], [-0.04, 0.06, -0.01]].forEach(([x, y, z]) =>
    add(dose, new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), M.amber), x, y, z),
  );
  dose.position.set(0, 0.66, 0);
  g.add(dose);
  const under = carton(0.42, 0.26, 0.34, true);
  under.position.set(0, 0, 0);
  g.add(under);
  [0, 1, 2].forEach((i) => {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    cyl(g, 0.012, 0.012, 0.34, M.steel, Math.cos(a) * 0.22, 2.42, Math.sin(a) * 0.22);
  });
  panel(g, 0.84, 1.95, 0.6, -Math.PI / 2 + 0.5);
  stackLight(g, 0.84, 2.14, -0.84);
  box(g, 0.5, 0.7, 0.3, M.livery, -0.62, 1.05, -0.62, 0.02);
  nameplate(g, 0, 1.95, 0.505);
  feet(g, [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]);
  return g;
}

function rotary() {
  const g = new THREE.Group();
  box(g, 1.7, 0.86, 1.3, M.livery, 0, 0.52, 0, 0.035);
  box(g, 1.74, 0.035, 1.34, M.steel, 0, 0.965, 0, 0.012);
  [-0.55, 0, 0.55].forEach((x) => box(g, 0.48, 0.62, 0.01, M.steel, x, 0.52, 0.652, 0.01));
  // carousel
  cyl(g, 0.16, 0.2, 0.5, M.brushed, 0, 1.23, 0);
  const car = new THREE.Group();
  cyl(car, 0.56, 0.56, 0.04, M.steel);
  cyl(car, 0.2, 0.2, 0.09, M.dark, 0, 0.05, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const arm = new THREE.Group();
    box(arm, 0.05, 0.03, 0.2, M.brushed, 0, -0.03, 0.62, 0.006);
    box(arm, 0.2, 0.03, 0.03, M.dark, 0, -0.04, 0.72, 0.006);
    const p = pouch(1.05, i < 5 ? packMats[2] : M.cream);
    p.position.set(0, -0.17, 0.74);
    arm.add(p);
    arm.rotation.y = a;
    car.add(arm);
  }
  car.position.y = 1.5;
  car.name = "carousel";
  g.add(car);
  // filler head
  box(g, 0.07, 1.2, 0.07, M.steel, -0.78, 1.58, -0.56, 0.01);
  box(g, 0.9, 0.06, 0.07, M.steel, -0.36, 2.16, -0.56, 0.01).rotation.y = -0.62;
  cyl(g, 0.24, 0.07, 0.34, M.steel, 0.0, 2.1, 0.72, true).material = M.hopper;
  cyl(g, 0.05, 0.04, 0.26, M.brushed, 0, 1.82, 0.72).name = "nozzle";
  box(g, 0.05, 0.05, 1.3, M.steel, -0.02, 2.16, 0.1, 0.01);
  // magazine
  box(g, 0.22, 0.3, 0.26, M.steel, 0.98, 1.14, 0.2, 0.01);
  [0, 1, 2, 3, 4].forEach((i) => box(g, 0.006, 0.24, 0.2, M.cream, 0.9 + i * 0.03, 1.4, 0.2, 0.002));
  panel(g, -0.86, 1.5, 0.74, 0.5);
  box(g, 0.04, 0.5, 0.04, M.steel, -0.86, 1.2, 0.72, 0.006);
  stackLight(g, -0.78, 2.19, -0.56);
  estop(g, 0.6, 0.78, 0.66);
  nameplate(g, 0, 0.84, 0.66);
  [-0.55, 0, 0.55].forEach((x) => handle(g, x + 0.18, 0.52, 0.66));
  feet(g, [[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.55], [0.75, 0.55]]);
  return g;
}

function bottle(scale = 1, fill = true) {
  const b = new THREE.Group();
  const juice = cyl(b, 0.052, 0.052, 0.15, M.liquid, 0, 0.085, 0);
  juice.name = "juice";
  juice.visible = fill;
  cyl(b, 0.058, 0.058, 0.22, M.glass, 0, 0.11, 0);
  cyl(b, 0.024, 0.056, 0.06, M.glass, 0, 0.25, 0);
  cyl(b, 0.026, 0.026, 0.03, M.accent, 0, 0.295, 0);
  b.scale.setScalar(scale);
  return b;
}

function liquid() {
  const g = new THREE.Group();
  conveyor(g, 2.6, 0.22, 0.92, 0, 0.1);
  // gantry
  [-0.62, 0.62].forEach((x) => [-0.32, 0.42].forEach((z) => box(g, 0.06, 2.0, 0.06, M.steel, x, 1.06, z, 0.01)));
  box(g, 1.3, 0.05, 0.8, M.steel, 0, 2.08, 0.05, 0.012);
  box(g, 1.24, 0.9, 0.01, M.glass, 0, 1.52, 0.42, 0.004);
  box(g, 1.18, 0.62, 0.6, M.livery, 0, 0.42, 0.05, 0.03);
  nameplate(g, 0, 0.6, 0.355);
  stackLight(g, 0.5, 2.105, -0.2);
  estop(g, 0.4, 0.5, 0.356);
  // tank
  const tank = add(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.72, 12, 40), M.steel), 0, 2.42, 0.05);
  tank.rotation.z = Math.PI / 2;
  cyl(g, 0.07, 0.07, 0.08, M.brushed, 0, 2.72, 0.05);
  [-0.3, 0.3].forEach((x) => box(g, 0.05, 0.12, 0.3, M.brushed, x, 2.14, 0.05, 0.01));
  // manifold and nozzles: one block that dips into the bottle necks, with a jet of liquid under each nozzle
  const man = new THREE.Group();
  man.name = "manifold";
  box(man, 1.2, 0.07, 0.1, M.brushed, 0, 1.78, 0.1, 0.02);
  for (let i = 0; i < 6; i++) {
    const x = -0.5 + i * 0.2;
    cyl(man, 0.02, 0.02, 0.3, M.steel, x, 1.6, 0.1);
    cyl(man, 0.012, 0.02, 0.07, M.dark, x, 1.42, 0.1);
    cyl(man, 0.007, 0.007, 0.16, M.liquid, x, 1.31, 0.1).name = `jet${i}`;
    cyl(g, 0.012, 0.012, 0.26, M.steel, x, 2.0, 0.1);
  }
  g.add(man);
  // bottles stand one pitch apart so six of them sit exactly under the six nozzles
  for (let i = 0; i < 11; i++) {
    const b = bottle(1, i >= 3);
    b.name = `bottle${i}`;
    b.position.set(-1.1 + i * 0.2, 0.94, 0.1);
    g.add(b);
  }
  box(g, 0.04, 0.04, 0.34, M.steel, 0.66, 1.66, 0.56, 0.006);
  panel(g, 0.74, 1.62, 0.76, -0.4);
  feet(g, [[-0.55, -0.2], [0.55, -0.2], [-0.55, 0.3], [0.55, 0.3]]);
  return g;
}

function carton(w = 0.5, h = 0.36, d = 0.38, open = false) {
  const c = new THREE.Group();
  box(c, w, h, d, M.kraft, 0, h / 2, 0, 0.006);
  if (open) {
    [-1, 1].forEach((s) => (box(c, w, 0.008, d / 2, M.kraft, 0, h + 0.06, s * (d / 2 + 0.07), 0.002).rotation.x = s * -0.9));
    [-1, 1].forEach((s) => (box(c, d / 2.4, 0.008, d, M.kraft, s * (w / 2 + 0.07), h + 0.05, 0, 0.002).rotation.z = s * 0.9));
  } else {
    box(c, w + 0.002, 0.004, 0.06, M.cream, 0, h + 0.001, 0, 0.001);
    box(c, 0.004, 0.1, 0.06, M.cream, w / 2 + 0.001, h - 0.05, 0, 0.001);
    box(c, 0.004, 0.1, 0.06, M.cream, -w / 2 - 0.001, h - 0.05, 0, 0.001);
  }
  return c;
}

function cartoner() {
  const g = new THREE.Group();
  conveyor(g, 3.0, 0.5, 0.7, 0.1, 0);
  // cage
  [-0.7, 0.7].forEach((x) => [-0.58, 0.58].forEach((z) => box(g, 0.07, 2.1, 0.07, M.steel, x, 1.1, z, 0.01)));
  [-0.58, 0.58].forEach((z) => box(g, 1.47, 0.07, 0.07, M.steel, 0, 2.12, z, 0.01));
  [-0.7, 0.7].forEach((x) => box(g, 0.07, 0.07, 1.23, M.steel, x, 2.12, 0, 0.01));
  box(g, 1.33, 1.15, 0.01, M.glass, 0, 1.5, 0.58, 0.004);
  box(g, 1.33, 1.15, 0.01, M.glass, 0, 1.5, -0.58, 0.004);
  box(g, 1.4, 0.52, 1.16, M.paint, 0, 0.3, 0, 0.03).visible = false;
  // gantry and pick head
  box(g, 1.4, 0.06, 0.1, M.brushed, 0, 1.98, 0, 0.012);
  const picker = new THREE.Group();
  picker.name = "picker";
  box(picker, 0.16, 0.14, 0.16, M.dark, 0, 1.9, 0, 0.02);
  cyl(picker, 0.025, 0.025, 0.5, M.steel, 0, 1.6, 0);
  box(picker, 0.44, 0.04, 0.3, M.brushed, 0, 1.34, 0, 0.01);
  const load = new THREE.Group();
  load.name = "load";
  [-0.14, 0, 0.14].forEach((x) =>
    [-0.08, 0.08].forEach((z) => {
      cyl(picker, 0.016, 0.022, 0.05, M.rubber, x, 1.3, z);
      const p = pouch(0.72, M.pack2);
      p.rotation.x = -Math.PI / 2;
      p.position.set(x, 1.25, z);
      load.add(p);
    }),
  );
  picker.add(load);
  g.add(picker);
  // the pouches waiting to be picked, on a small shelf inside the cage
  box(g, 0.5, 0.03, 0.36, M.steel, -0.44, 1.06, 0, 0.008);
  const open = carton(0.52, 0.36, 0.4, true);
  open.name = "boxOpen";
  open.position.set(0, 0.725, 0);
  g.add(open);
  const shut = carton(0.52, 0.36, 0.4);
  shut.name = "boxOut";
  shut.position.set(1.15, 0.725, 0);
  g.add(shut);
  // flat blanks
  [0, 1, 2, 3, 4, 5].forEach((i) => (box(g, 0.012, 0.6, 0.5, M.kraft, -1.2 - i * 0.022, 1.06, 0, 0.002).rotation.z = 0.12));
  box(g, 0.3, 0.04, 0.56, M.steel, -1.28, 0.74, 0, 0.01);
  panel(g, 0.82, 1.5, 0.76, -0.45);
  box(g, 0.04, 0.04, 0.26, M.steel, 0.74, 1.5, 0.66, 0.006);
  stackLight(g, 0.6, 2.155, -0.5);
  box(g, 0.5, 0.9, 0.28, M.livery, -0.38, 0.5, -0.76, 0.02);
  [-0.7, 0.7].forEach((x) => [-0.58, 0.58].forEach((z) => box(g, 0.09, 0.3, 0.09, M.yellow, x, 0.2, z, 0.012)));
  return g;
}

function checkweigher() {
  const g = new THREE.Group();
  conveyor(g, 0.8, 0.3, 0.86, -0.92, 0);
  conveyor(g, 0.8, 0.3, 0.86, 0.92, 0);
  conveyor(g, 0.86, 0.3, 0.86, 0, 0, false);
  box(g, 0.5, 0.1, 0.34, M.dark, 0, 0.76, 0, 0.02);
  box(g, 0.7, 0.62, 0.42, M.livery, 0, 0.4, 0, 0.03);
  nameplate(g, 0, 0.62, 0.22);
  box(g, 0.6, 0.5, 0.01, M.steel, 0, 0.4, 0.212, 0.01);
  // display
  cyl(g, 0.03, 0.03, 0.9, M.steel, 0, 1.25, -0.26);
  const disp = new THREE.Group();
  box(disp, 0.42, 0.3, 0.07, M.paint, 0, 0, 0, 0.02);
  box(disp, 0.34, 0.2, 0.012, M.screen, 0, 0.01, 0.036, 0.004);
  disp.position.set(0, 1.74, -0.2);
  disp.rotation.x = -0.2;
  g.add(disp);
  // rejector and bin
  box(g, 0.12, 0.12, 0.1, M.brushed, 0.86, 0.98, -0.24, 0.015);
  const pusher = cyl(g, 0.012, 0.012, 0.12, M.steel, 0.86, 0.98, -0.16);
  pusher.rotation.x = Math.PI / 2;
  pusher.name = "pusher";
  box(pusher, 0.1, 0.012, 0.07, M.brushed, 0, 0.066, 0, 0.004);
  const bin = add(g, new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.5, 0.36, 3, 0.03), M.steel), 0.86, 0.36, 0.46);
  bin.material = M.brushed;
  for (let i = 0; i < 4; i++) {
    const p = pouch(1, packMats[i % 3]);
    p.name = `cw${i}`;
    p.rotation.x = -Math.PI / 2;
    p.position.set(-1.1 + i * 0.65, 0.915, 0);
    g.add(p);
  }
  const rej = pouch(1, M.cream);
  rej.rotation.set(-1.0, 0.3, 0.2);
  rej.position.set(0.86, 0.72, 0.42);
  g.add(rej);
  feet(g, [[-0.3, -0.16], [0.3, -0.16], [-0.3, 0.16], [0.3, 0.16]]);
  return g;
}

function product(kind: ModelKind) {
  const g = new THREE.Group();
  const S = 4;
  if (kind === "p-pillow") {
    const p = pouch(S);
    p.position.y = 0.48;
    p.rotation.set(0, 0.35, 0.08);
    g.add(p);
  } else if (kind === "p-standup") {
    const body = add(g, new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.9, 0.26, 6, 0.12), M.cream), 0, 0.46, 0);
    body.scale.set(1, 1, 0.8);
    box(g, 0.62, 0.07, 0.03, M.cream, 0, 0.93, 0, 0.01);
    box(g, 0.6, 0.02, 0.04, M.dark, 0, 0.84, 0, 0.008);
    box(g, 0.4, 0.3, 0.004, M.accent, 0, 0.44, 0.106, 0.002);
    g.rotation.y = 0.4;
  } else if (kind === "p-bottle") {
    const b = bottle(3.2);
    g.add(b);
  } else if (kind === "p-jar") {
    cyl(g, 0.3, 0.3, 0.56, M.glass, 0, 0.3, 0);
    cyl(g, 0.27, 0.27, 0.42, M.liquid, 0, 0.24, 0);
    cyl(g, 0.31, 0.31, 0.12, M.accent, 0, 0.64, 0);
  } else if (kind === "p-carton") {
    const c = carton(0.9, 0.62, 0.66);
    c.rotation.y = 0.5;
    g.add(c);
  } else if (kind === "p-can") {
    cyl(g, 0.27, 0.27, 0.72, M.steel, 0, 0.36, 0);
    cyl(g, 0.275, 0.275, 0.4, M.accent, 0, 0.36, 0);
    cyl(g, 0.25, 0.27, 0.03, M.brushed, 0, 0.735, 0);
  } else if (kind === "p-sachet") {
    [-0.36, 0, 0.36].forEach((x, i) => {
      const s = pouch(2.1, i === 1 ? M.cream : M.accent);
      s.position.set(x, 0.5 - Math.abs(x) * 0.12, 0);
      s.rotation.z = -x * 0.3;
      g.add(s);
    });
  } else if (kind === "p-bag") {
    const body = add(g, new THREE.Mesh(new RoundedBoxGeometry(0.7, 1.0, 0.3, 6, 0.13), M.kraft), 0, 0.5, 0);
    body.scale.set(1, 1, 0.9);
    box(g, 0.7, 0.06, 0.03, M.kraft, 0, 1.02, 0, 0.01);
    box(g, 0.42, 0.34, 0.004, M.accent, 0, 0.52, 0.137, 0.002);
    g.rotation.y = -0.4;
  }
  return g;
}

export function buildModel(kind: ModelKind): THREE.Group {
  switch (kind) {
    case "vffs":
      return vffs();
    case "weigher":
      return weigher();
    case "rotary":
      return rotary();
    case "liquid":
      return liquid();
    case "cartoner":
      return cartoner();
    case "checkweigher":
      return checkweigher();
    default:
      return product(kind);
  }
}