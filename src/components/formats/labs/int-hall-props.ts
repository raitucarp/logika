import * as THREE from "three";
import { forEach, times } from "lodash-es";
import { match } from "ts-pattern";
import { BOX, CRATE, RACK_TOP, RACK_Z, TABLE, boxX } from "./int-hall-layout";

export const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

const plain = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness });

/** Crate colours: the blue fibre crates of fish handed in to the auction, the red ones of ice taken out of it. */
export const CRATE_TONE = { in: 0x2f6f9f, out: 0xc0533a };
/** Tag backgrounds on the stage. */
export const TAG_BG = { in: "#24557a", out: "#9c3f2a", slip: "#3b2414", box: "#5a4128", boxLit: "#b7791f", name: "#4a5a3a" };

/**
 * A fibre crate: an open box with a darker rim and ice showing on top, and two fish on the ice of a crate in.
 * Built with its bottom at y = 0, so a stack is crates lifted by their height.
 */
export function makeCrate(kind: "in" | "out") {
  const g = new THREE.Group();
  const body = plain(CRATE_TONE[kind], 0.55);
  const rim = plain(kind === "in" ? 0x1f4f73 : 0x8a3a26, 0.5);
  g.add(mesh(new THREE.BoxGeometry(CRATE.w, CRATE.h * 0.85, CRATE.d), body, 0, CRATE.h * 0.425, 0));
  g.add(mesh(new THREE.BoxGeometry(CRATE.w + 0.012, 0.02, CRATE.d + 0.012), rim, 0, CRATE.h * 0.9, 0));
  g.add(mesh(new THREE.BoxGeometry(CRATE.w * 0.86, 0.012, CRATE.d * 0.82), plain(0xe8f2f4, 0.3), 0, CRATE.h * 0.86, 0));
  const fish = plain(0x9aa7ad, 0.35);
  forEach(kind === "in" ? [-1, 1] : [], (s) => {
    const f = mesh(new THREE.CapsuleGeometry(0.018, 0.12, 3, 8), fish, s * 0.05, CRATE.h * 0.9, s * 0.03);
    f.rotation.z = Math.PI / 2;
    g.add(f);
  });
  return g;
}

/** The slip table: a teak top on four legs, with the slip-board's ledger book at one corner. */
export function makeTable() {
  const g = new THREE.Group();
  const teak = plain(0x8a5a32, 0.6);
  g.add(mesh(new THREE.BoxGeometry(TABLE.w, 0.05, TABLE.d), teak, 0, TABLE.y - 0.025, TABLE.z));
  forEach([[-1, -1], [-1, 1], [1, -1], [1, 1]], ([sx, sz]) =>
    g.add(mesh(new THREE.BoxGeometry(0.05, TABLE.y - 0.05, 0.05), teak, (sx * (TABLE.w - 0.12)) / 2, (TABLE.y - 0.05) / 2, TABLE.z + (sz * (TABLE.d - 0.12)) / 2))
  );
  g.add(mesh(new THREE.BoxGeometry(0.26, 0.04, 0.2), plain(0x2f5d4a, 0.8), -0.3, TABLE.y + 0.02, TABLE.z + 0.2));
  return g;
}

/** A slip of paper: a thin white card with a blue line where the balance is written. */
export function makeSlipCard(tint = 0xfbf6ea) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.2, 0.006, 0.13), plain(tint, 0.9), 0, 0, 0));
  g.add(mesh(new THREE.BoxGeometry(0.14, 0.008, 0.01), plain(0x2f5d8a, 0.8), 0, 0.001, 0.02));
  return g;
}

/** The long low rack Mbah Sumi's boxes stand on. */
export function makeRack(max: number) {
  const g = new THREE.Group();
  const wood = plain(0x6b4226, 0.65);
  const len = boxX(max) * 2 + BOX.w + 0.3;
  g.add(mesh(new THREE.BoxGeometry(len, 0.05, BOX.d + 0.16), wood, 0, RACK_TOP - 0.025, RACK_Z));
  forEach([-1, 0, 1], (s) => g.add(mesh(new THREE.BoxGeometry(0.06, RACK_TOP - 0.05, BOX.d), wood, (s * (len - 0.1)) / 2, (RACK_TOP - 0.05) / 2, RACK_Z)));
  return g;
}

/**
 * One balance box: four plank walls round an open top, and a painted band (red below zero, blue above, gold at
 * zero) whose own material glows when the box is hovered or clicked; an invisible hit box covers box and tag.
 */
export function makeBox(d: number) {
  const g = new THREE.Group();
  const wood = plain(0xc9a46a, 0.7);
  const bandColor = match(Math.sign(d))
    .with(-1, () => CRATE_TONE.out)
    .with(1, () => CRATE_TONE.in)
    .otherwise(() => 0xd9a520);
  const band = new THREE.MeshStandardMaterial({
    color: bandColor, roughness: 0.5, emissive: 0xffc04d, emissiveIntensity: 0,
  });
  const { w, h, d: depth } = BOX;
  const walls = [
    [w, h, 0.02, 0, depth / 2], [w, h, 0.02, 0, -depth / 2], [0.02, h, depth, w / 2, 0], [0.02, h, depth, -w / 2, 0],
  ];
  forEach(walls, ([a, b, c, x, z]) => g.add(mesh(new THREE.BoxGeometry(a, b, c), wood, x, h / 2, z)));
  g.add(mesh(new THREE.BoxGeometry(w, 0.015, depth), wood, 0, 0.008, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.006, 0.045, 0.024), band, 0, h * 0.62, depth / 2 + 0.002));
  const hit = mesh(new THREE.BoxGeometry(BOX.w + 0.1, 1.7, depth + 0.2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 0.75, 0);
  hit.userData.balance = d;
  g.add(hit);
  g.position.set(boxX(d), RACK_TOP, RACK_Z);
  return { group: g, band, hit };
}

/** A pool of slip cards, hidden until a slip is filed into the box. */
export const makeCardPool = (count: number, tint: number) => times(count, () => makeSlipCard(tint));
