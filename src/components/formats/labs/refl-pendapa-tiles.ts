import * as THREE from "three";
import { first, forEach, last, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ReflRowStatus, ReflTile } from "@/data/schema/reflections-lab";
import { makeFitLabel } from "./refl-tile-label";
import { TABLE_TOP, type PendapaLantern } from "./refl-pendapa-scene";

const SPACING = 1.08;
const TILE_H = 0.62;
const NAME_HEX = { body: 0x1f8f8a, label: "#0f5e5a" };
const PRED_HEX = { body: 0xd9a43a, label: "#8a5a10" };
const CORAL = 0xd9543a;

export interface TileRig {
  readonly tiles: THREE.Mesh[];
  readonly arcMat: THREE.MeshStandardMaterial | null;
  readonly lantern: PendapaLantern;
}

const slotX = (i: number, n: number) => (i - (n - 1) / 2) * SPACING;

/** Wooden word blocks on the table; each keeps its row position in `userData.slot` for picking. */
function makeTiles(row: ReflTile[], status: ReflRowStatus) {
  const geo = new THREE.BoxGeometry(0.92, TILE_H, 0.18);
  return map(row, ({ kind, spriteText }, i) => {
    const hex = kind === "name" ? NAME_HEX : PRED_HEX;
    const isStrayPredicate = status === "broken" && kind === "predicate";
    const body = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        color: hex.body, roughness: 0.4, clearcoat: 0.6,
        emissive: isStrayPredicate ? CORAL : 0x000000, emissiveIntensity: isStrayPredicate ? 0.45 : 0,
      })
    );
    body.position.set(slotX(i, row.length), TABLE_TOP + TILE_H / 2, 0);
    body.userData.slot = i;
    const label = makeFitLabel(spriteText, hex.label);
    label.position.set(0, 0.02, 0.2);
    body.add(label);
    return body;
  });
}

/** A gold thread that ties the two names together through the predicate. */
function makeArc(tiles: THREE.Mesh[]) {
  const start = first(tiles)?.position;
  const end = last(tiles)?.position;
  if (!start || !end) return null;
  const top = TABLE_TOP + TILE_H + 0.08;
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(start.x, top, 0),
    new THREE.Vector3((start.x + end.x) / 2, top + 1.1, 0),
    new THREE.Vector3(end.x, top, 0)
  );
  const mat = new THREE.MeshStandardMaterial({ color: 0xf2c75c, emissive: 0xe0a930, emissiveIntensity: 0.8, metalness: 0.6, roughness: 0.25 });
  return { mesh: new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.035, 10, false), mat), mat };
}

/** Places the row on the table; returns what the frame loop animates. */
export function placeRow(root: THREE.Group, row: ReflTile[], status: ReflRowStatus, lantern: PendapaLantern): TileRig {
  const tiles = makeTiles(row, status);
  if (tiles.length > 0) root.add(...tiles);
  const arc = status === "sentence" ? makeArc(tiles) : null;
  if (arc) root.add(arc.mesh);
  return { tiles, arcMat: arc?.mat ?? null, lantern };
}

/** Lantern glow per status; loose names drift, a sentence stands still and its thread pulses. */
export function stepRow(rig: TileRig, status: ReflRowStatus, elapsed: number) {
  const glow = match(status)
    .with("sentence", () => 2.4)
    .with("broken", () => 0.7)
    .with("names", () => 0.12)
    .with("empty", () => 0.25)
    .exhaustive();
  const color = status === "broken" ? CORAL : 0xffb347;
  rig.lantern.bulbMat.emissive.lerp(new THREE.Color(color), 0.1);
  rig.lantern.bulbMat.emissiveIntensity += (glow - rig.lantern.bulbMat.emissiveIntensity) * 0.08;
  rig.lantern.light.intensity += (glow * 1.4 - rig.lantern.light.intensity) * 0.08;
  forEach(rig.tiles, ({ position, rotation }, i) => {
    const drift = status === "names" ? Math.sin(elapsed * 1.6 + i * 1.3) * 0.07 : 0;
    position.y += (TABLE_TOP + TILE_H / 2 + Math.max(0, drift) - position.y) * 0.12;
    rotation.z += ((status === "names" ? drift * 0.6 : 0) - rotation.z) * 0.12;
  });
  if (rig.arcMat) rig.arcMat.emissiveIntensity = 0.7 + Math.sin(elapsed * 3) * 0.3;
}
