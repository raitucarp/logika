import * as THREE from "three";
import { flatMap, forEach, map } from "lodash-es";
import { makeLabelSprite } from "./three-label";
import { makeTile, SCRIBE, TILE } from "./inverse-scribe-tiles";
import type { StripTrip, TileKind } from "./inverse-strip-math";
import type { AddRowBedInput, CreateTileInput } from "./inverse-scribe-scene-types";
import { addLamp, addLights, addRoom, TOP } from "./inverse-scribe-scene-room";

export const ROW_Z = [-0.62, 0.02, 0.66];
const GAP = 0.5;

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
export const placeX = (index: number, tileCount: number) => (index - (tileCount - 1) / 2) * GAP;

/** The bed under a row: a long lontar leaf for signs, a sheet of paper for spellings. */
function addBed(root: THREE.Group, kind: TileKind, z: number, tileCount: number) {
  const color = kind === "sign" ? SCRIBE.leaf : SCRIBE.paper;
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(tileCount * GAP + 0.3, 0.012, TILE.depth + 0.14),
    new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
  );
  bed.position.set(0, TOP + 0.006, z);
  root.add(bed);
}

/** The row tag floating at the left end of a row. */
function addTag(root: THREE.Group, text: string, z: number, tileCount: number) {
  const tag = makeLabelSprite(text, "#3a2516", "#f6ead2");
  tag.scale.set(0.7, 0.35, 1);
  tag.position.set(placeX(0, tileCount) - 0.62, TOP + 0.22, z);
  root.add(tag);
}

/** Builds the table for one run: three beds, three row tags, and every tile with its timing. */
export function buildScribeScene(scene: THREE.Scene, root: THREE.Group, trip: StripTrip, tags: string[]): ScribeRig {
  addLights(scene);
  addRoom(root);
  const lamp = addLamp(root);
  const length = trip.source.length;
  const rows: { labels: (string | undefined)[]; kind: TileKind }[] = [
    { labels: trip.source, kind: trip.kinds.source },
    { labels: trip.middle, kind: trip.kinds.middle },
    { labels: trip.result, kind: trip.kinds.result },
  ];
  const addRowBed = ({ kind }: AddRowBedInput, row: number) => {
    addBed(root, kind, ROW_Z[row], length);
    addTag(root, tags[row] ?? "", ROW_Z[row], length);
  };
  forEach(rows, addRowBed);
  const createTile = ({ labels, kind }: CreateTileInput, row: number) => {
    const createRowTile = (label: string | undefined, slot: number) => {
      const group = new THREE.Group();
      const tile = makeTile(label, kind);
      tile.userData.slot = slot;
      const glow = new THREE.MeshBasicMaterial({ color: 0x2f8f5b, transparent: true, opacity: 0, depthWrite: false });
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(TILE.width + 0.1, TILE.depth + 0.1), glow);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -TILE.height / 2 + 0.004;
      group.add(halo, tile);
      const to = new THREE.Vector3(placeX(slot, length), TOP + 0.02 + TILE.height / 2, ROW_Z[row]);
      const from = row === 0 ? to.clone() : new THREE.Vector3(placeX(slot, length), to.y, ROW_Z[row - 1]);
      const start = row === 0 ? 0 : 0.5 + (row - 1) * (length * 0.35 + 0.6) + slot * 0.35;
      group.position.copy(from);
      root.add(group);
      return { slot, row, group, hit: tile, from, to, start, glow, isHome: trip.home[slot] ?? false };
    };
    return map(labels, createRowTile);
  };
  const tiles = flatMap(rows, createTile);
  return { tiles, lamp };
}
