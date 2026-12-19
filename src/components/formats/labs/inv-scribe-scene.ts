import * as THREE from "three";
import { flatMap, forEach, map } from "lodash-es";
import { makeLabelSprite } from "./three-label";
import { makeTile, SCRIBE, TILE } from "./inv-scribe-tiles";
import type { StripTrip, TileKind } from "./inv-strip-math";

export const ROW_Z = [-0.62, 0.02, 0.66];
const GAP = 0.5;
const TOP = 0.0;

/** One tile on the table: where it starts, where it lands, when it moves, and (last row) whether it came home. */
export interface TileRig {
  readonly slot: number;
  readonly row: number;
  readonly group: THREE.Group;
  /** The tile mesh, for picking. */
  readonly hit: THREE.Mesh;
  readonly from: THREE.Vector3;
  readonly to: THREE.Vector3;
  readonly start: number;
  readonly glow: THREE.MeshBasicMaterial;
  readonly isHome: boolean;
}

export interface ScribeRig {
  readonly tiles: TileRig[];
  readonly lamp: THREE.PointLight;
}

/** x of place i in a centred row of n. */
export const placeX = (i: number, n: number) => (i - (n - 1) / 2) * GAP;

function addLights(scene: THREE.Scene) {
  scene.fog = new THREE.Fog(0x2a1d14, 6, 14);
  scene.add(new THREE.HemisphereLight(0xf4e2c4, 0x2a1a10, 0.9));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.3);
  sun.position.set(-3, 5, 3);
  scene.add(sun);
}

/** The house on stilts: plank floor, a woven bamboo wall with a window of evening light, the low writing table. */
function addRoom(root: THREE.Group) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.8 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.85 }));
  floor.position.set(0, -0.55, 0);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(8, 3.4, 0.1), new THREE.MeshStandardMaterial({ color: 0xb08a55, roughness: 0.95 }));
  wall.position.set(0, 1.1, -2.3);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshBasicMaterial({ color: 0xf2b56b }));
  glass.position.set(1.6, 1.3, -2.24);
  const table = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 2.2), wood);
  table.position.set(0, TOP - 0.05, 0.02);
  const legs = map([[-1.65, -0.95], [1.65, -0.95], [-1.65, 0.99], [1.65, 0.99]], ([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.1), wood);
    leg.position.set(x, -0.3, z);
    return leg;
  });
  root.add(floor, wall, glass, table, ...legs);
}

/** A clay oil lamp (pelita) at the corner of the table; its flame is a small warm light. */
function addLamp(root: THREE.Group) {
  const clay = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.7 }));
  clay.position.set(-1.55, TOP + 0.05, -0.85);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc46b }));
  flame.position.set(-1.55, TOP + 0.16, -0.85);
  const lamp = new THREE.PointLight(0xffb347, 1.2, 4);
  lamp.position.copy(flame.position);
  root.add(clay, flame, lamp);
  return lamp;
}

/** The bed under a row: a long lontar leaf for signs, a sheet of paper for spellings. */
function addBed(root: THREE.Group, kind: TileKind, z: number, n: number) {
  const color = kind === "sign" ? SCRIBE.leaf : SCRIBE.paper;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(n * GAP + 0.3, 0.012, TILE.d + 0.14), new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));
  bed.position.set(0, TOP + 0.006, z);
  root.add(bed);
}

/** The row tag floating at the left end of a row. */
function addTag(root: THREE.Group, text: string, z: number, n: number) {
  const tag = makeLabelSprite(text, "#3a2516", "#f6ead2");
  tag.scale.set(0.7, 0.35, 1);
  tag.position.set(placeX(0, n) - 0.62, TOP + 0.22, z);
  root.add(tag);
}

/** Builds the table for one run: three beds, three row tags, and every tile with its timing. */
export function buildScribeScene(scene: THREE.Scene, root: THREE.Group, trip: StripTrip, tags: string[]): ScribeRig {
  addLights(scene);
  addRoom(root);
  const lamp = addLamp(root);
  const n = trip.source.length;
  const rows: { labels: (string | undefined)[]; kind: TileKind }[] = [
    { labels: trip.source, kind: trip.kinds.source },
    { labels: trip.middle, kind: trip.kinds.middle },
    { labels: trip.result, kind: trip.kinds.result },
  ];
  forEach(rows, ({ kind }, row) => {
    addBed(root, kind, ROW_Z[row], n);
    addTag(root, tags[row] ?? "", ROW_Z[row], n);
  });
  const tiles = flatMap(rows, ({ labels, kind }, row) =>
    map(labels, (label, slot) => {
      const group = new THREE.Group();
      const tile = makeTile(label, kind);
      tile.userData.slot = slot;
      const glow = new THREE.MeshBasicMaterial({ color: 0x2f8f5b, transparent: true, opacity: 0, depthWrite: false });
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(TILE.w + 0.1, TILE.d + 0.1), glow);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -TILE.h / 2 + 0.004;
      group.add(halo, tile);
      const to = new THREE.Vector3(placeX(slot, n), TOP + 0.02 + TILE.h / 2, ROW_Z[row]);
      const from = row === 0 ? to.clone() : new THREE.Vector3(placeX(slot, n), to.y, ROW_Z[row - 1]);
      const start = row === 0 ? 0 : 0.5 + (row - 1) * (n * 0.35 + 0.6) + slot * 0.35;
      group.position.copy(from);
      root.add(group);
      return { slot, row, group, hit: tile, from, to, start, glow, isHome: trip.home[slot] ?? false };
    })
  );
  return { tiles, lamp };
}
