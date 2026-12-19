import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";

/** Everything on the stage the learner can point at. */
export type SasKey = "f" | "g" | "a" | "lub" | "sasando" | "peg";

/** A material of its own (so a hover glow lights only that part). */
export const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });

export const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

/** A nearly invisible box that only catches the pointer for a small part. */
export function hitBox(w: number, h: number, d: number, key: SasKey) {
  const m = mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, depthWrite: false }));
  m.userData.key = key;
  return m;
}

/** Lontar leaf: pale gold with darker ribs running along its folds (u runs round the fan). */
export function lontarTexture(ribs: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#dcbc72";
    ctx.fillRect(0, 0, 512, 64);
    forEach(range(ribs), (i) => {
      const x = (i + 0.5) * (512 / ribs);
      ctx.fillStyle = "#b48a3e";
      ctx.fillRect(x - 2, 0, 4, 64);
      ctx.fillStyle = "#ead39a";
      ctx.fillRect(x + 4, 0, 6, 64);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The tube runs from TUBE.y0 to TUBE.y1, radius TUBE.r; strings run round its front half. */
export const TUBE = { y0: 0.16, y1: 1.96, r: 0.1 };
const STRINGS = 11;
const PEG_Y = TUBE.y1 - 0.08;
const stringAngle = (i: number) => -1.2 + (2.4 * i) / (STRINGS - 1);
const around = (a: number, r: number, y: number) => new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a));

export interface SasandoRig {
  readonly group: THREE.Group;
  /** The middle string, the one Ita is tuning: it shivers while the two tunings still beat. */
  readonly active: THREE.Mesh;
  readonly peg: THREE.Group;
  readonly glow: Record<"sasando" | "peg", THREE.MeshStandardMaterial[]>;
  readonly targets: THREE.Mesh[];
}

/**
 * A sasando of Rote: a bamboo tube on a small stand, eleven strings stretched along its front over little bridges
 * (senda), a tuning peg at the top of each, and the folded lontar leaf (haik) cupped round the back as resonator.
 */
export function makeSasando(): SasandoRig {
  const bamboo = std(0xd9b66a, { roughness: 0.5 });
  const node = std(0xa88440);
  const string = std(0xe8e2d0, { metalness: 0.6, roughness: 0.3 });
  const hot = std(0xf2c14e, { metalness: 0.5, roughness: 0.3, emissive: 0x7a4a10, emissiveIntensity: 0.4 });
  const wood = std(0x6b4226);
  const tube = mesh(new THREE.CylinderGeometry(TUBE.r, TUBE.r, TUBE.y1 - TUBE.y0, 24), bamboo, 0, (TUBE.y0 + TUBE.y1) / 2, 0);
  const nodes = map([0.62, 1.32], (y) => {
    const ring = mesh(new THREE.TorusGeometry(TUBE.r + 0.004, 0.012, 8, 28), node, 0, y, 0);
    ring.rotation.x = Math.PI / 2;
    return ring;
  });
  const stand = mesh(new THREE.CylinderGeometry(0.2, 0.24, TUBE.y0, 24), wood, 0, TUBE.y0 / 2, 0);
  const mid = Math.floor(STRINGS / 2);
  const strings = map(range(STRINGS), (i) => {
    const a = stringAngle(i);
    const p = around(a, TUBE.r + 0.022, (TUBE.y0 + 0.2 + PEG_Y - 0.04) / 2);
    return mesh(new THREE.CylinderGeometry(0.0045, 0.0045, PEG_Y - 0.04 - TUBE.y0 - 0.2, 6), i === mid ? hot : string, p.x, p.y, p.z);
  });
  const bridges = map(range(STRINGS * 2), (k) => {
    const i = k % STRINGS;
    const y = k < STRINGS ? TUBE.y0 + 0.22 + (i % 3) * 0.04 : PEG_Y - 0.1 - ((i + 1) % 3) * 0.05;
    const p = around(stringAngle(i), TUBE.r + 0.012, y);
    const b = mesh(new THREE.BoxGeometry(0.026, 0.02, 0.022), wood, p.x, p.y, p.z);
    b.rotation.y = stringAngle(i);
    return b;
  });
  const pegs = map(range(STRINGS), (i) => {
    const p = around(stringAngle(i), TUBE.r + 0.03, PEG_Y);
    const m = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), wood, p.x, p.y, p.z);
    m.rotation.set(Math.PI / 2, stringAngle(i), 0, "YXZ");
    return m;
  });
  const pegMat = std(0x8a5a32, { emissive: 0x000000 });
  const peg = new THREE.Group();
  peg.position.copy(around(0, TUBE.r + 0.07, PEG_Y));
  addAll(peg, mesh(new THREE.BoxGeometry(0.15, 0.04, 0.03), pegMat), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 10), pegMat).rotateX(Math.PI / 2));
  const lontar = std(0xffffff, { map: lontarTexture(22), side: THREE.DoubleSide, roughness: 0.85 });
  const haik = mesh(new THREE.SphereGeometry(1, 40, 18, Math.PI * 0.72, Math.PI * 1.56, Math.PI * 0.2, Math.PI * 0.72), lontar, 0, 1.0, -0.04);
  haik.scale.set(0.66, 1.0, 0.55);
  const stem = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.36, 10), std(0x9a7a3a), 0, 0.2, -0.05);
  strings[mid].userData.baseX = strings[mid].position.x;
  const group = addAll(new THREE.Group(), stand, tube, ...nodes, ...strings, ...bridges, ...pegs, peg, haik, stem);
  const body = hitBox(0.5, TUBE.y1 - TUBE.y0, 0.5, "sasando");
  body.position.y = (TUBE.y0 + TUBE.y1) / 2;
  const pegHit = hitBox(0.22, 0.12, 0.14, "peg");
  pegHit.position.copy(peg.position);
  addAll(group, body, pegHit);
  return { group, active: strings[mid], peg, glow: { sasando: [bamboo, lontar], peg: [pegMat] }, targets: [pegHit, body] };
}
