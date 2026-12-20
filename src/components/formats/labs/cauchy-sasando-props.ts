import * as THREE from "three";
import { map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { lontarTexture } from "./cauchy-sasando-texture";

/** Everything on the stage the learner can point at. */
export type SasKey = "upper" | "lower" | "midpoint" | "leastUpperBound" | "sasando" | "peg";

/** A material of its own (so a hover glow lights only that part). */
export const standard = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

/** A nearly invisible box that only catches the pointer for a small part. */
export function hitBox(width: number, height: number, depth: number, key: SasKey) {
  const otherMesh = mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, depthWrite: false })
  );
  otherMesh.userData.key = key;
  return otherMesh;
}

/** The tube runs from TUBE.y0 to TUBE.y1, radius TUBE.r; strings run round its front half. */
export const TUBE = { y0: 0.16, y1: 1.96, radius: 0.1 };
const STRINGS = 11;
const PEG_Y = TUBE.y1 - 0.08;
const stringAngle = (index: number) => -1.2 + (2.4 * index) / (STRINGS - 1);
const around = (angle: number, radius: number, y: number) =>
  new THREE.Vector3(radius * Math.sin(angle), y, radius * Math.cos(angle));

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
  const bamboo = standard(0xd9b66a, { roughness: 0.5 });
  const node = standard(0xa88440);
  const string = standard(0xe8e2d0, { metalness: 0.6, roughness: 0.3 });
  const hot = standard(0xf2c14e, { metalness: 0.5, roughness: 0.3, emissive: 0x7a4a10, emissiveIntensity: 0.4 });
  const wood = standard(0x6b4226);
  const tube = mesh(
    new THREE.CylinderGeometry(TUBE.radius, TUBE.radius, TUBE.y1 - TUBE.y0, 24),
    bamboo,
    0,
    (TUBE.y0 + TUBE.y1) / 2,
    0
  );
  const createNode = (y: number) => {
    const ring = mesh(new THREE.TorusGeometry(TUBE.radius + 0.004, 0.012, 8, 28), node, 0, y, 0);
    ring.rotation.x = Math.PI / 2;
    return ring;
  };
  const nodes = map([0.62, 1.32], createNode);
  const stand = mesh(new THREE.CylinderGeometry(0.2, 0.24, TUBE.y0, 24), wood, 0, TUBE.y0 / 2, 0);
  const mid = Math.floor(STRINGS / 2);
  const createString = (stringIndex: number) => {
    const angle = stringAngle(stringIndex);
    const vector = around(angle, TUBE.radius + 0.022, (TUBE.y0 + 0.2 + PEG_Y - 0.04) / 2);
    return mesh(
      new THREE.CylinderGeometry(0.0045, 0.0045, PEG_Y - 0.04 - TUBE.y0 - 0.2, 6),
      stringIndex === mid ? hot : string,
      vector.x,
      vector.y,
      vector.z
    );
  };
  const strings = map(range(STRINGS), createString);
  const createBridge = (stringIndex: number) => {
    const index = stringIndex % STRINGS;
    const y = stringIndex < STRINGS ? TUBE.y0 + 0.22 + (index % 3) * 0.04 : PEG_Y - 0.1 - ((index + 1) % 3) * 0.05;
    const vector = around(stringAngle(index), TUBE.radius + 0.012, y);
    const otherMesh = mesh(new THREE.BoxGeometry(0.026, 0.02, 0.022), wood, vector.x, vector.y, vector.z);
    otherMesh.rotation.y = stringAngle(index);
    return otherMesh;
  };
  const bridges = map(range(STRINGS * 2), createBridge);
  const createPeg = (stringIndex: number) => {
    const vector = around(stringAngle(stringIndex), TUBE.radius + 0.03, PEG_Y);
    const otherMesh = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), wood, vector.x, vector.y, vector.z);
    otherMesh.rotation.set(Math.PI / 2, stringAngle(stringIndex), 0, "YXZ");
    return otherMesh;
  };
  const pegs = map(range(STRINGS), createPeg);
  const pegMaterial = standard(0x8a5a32, { emissive: 0x000000 });
  const peg = new THREE.Group();
  peg.position.copy(around(0, TUBE.radius + 0.07, PEG_Y));
  addAll(
    peg,
    mesh(new THREE.BoxGeometry(0.15, 0.04, 0.03), pegMaterial),
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 10), pegMaterial).rotateX(Math.PI / 2)
  );
  const lontar = standard(0xffffff, { map: lontarTexture(22), side: THREE.DoubleSide, roughness: 0.85 });
  const haik = mesh(
    new THREE.SphereGeometry(1, 40, 18, Math.PI * 0.72, Math.PI * 1.56, Math.PI * 0.2, Math.PI * 0.72),
    lontar,
    0,
    1.0,
    -0.04
  );
  haik.scale.set(0.66, 1.0, 0.55);
  const stem = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.36, 10), standard(0x9a7a3a), 0, 0.2, -0.05);
  strings[mid].userData.baseX = strings[mid].position.x;
  const group = addAll(new THREE.Group(), stand, tube, ...nodes, ...strings, ...bridges, ...pegs, peg, haik, stem);
  const body = hitBox(0.5, TUBE.y1 - TUBE.y0, 0.5, "sasando");
  body.position.y = (TUBE.y0 + TUBE.y1) / 2;
  const pegHit = hitBox(0.22, 0.12, 0.14, "peg");
  pegHit.position.copy(peg.position);
  addAll(group, body, pegHit);
  return {
    group,
    active: strings[mid],
    peg,
    glow: { sasando: [bamboo, lontar], peg: [pegMaterial] },
    targets: [pegHit, body],
  };
}
