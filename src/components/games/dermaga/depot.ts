import * as THREE from "three";
import { makeBlock, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { rowOfItems } from "./items";
import { DEPOT_Z } from "./layout";
import { extensionOf, isNumeral, signOf } from "./rules";
import { PLAN } from "./plan";
import { sizeText } from "./text";
import type { Depot, DepotSpecification, Labels } from "./types";

const BODY = { width: 1.5, height: 1.0, depth: 1.25 };
const WALLS = ["#ecdfc3", "#dccaa6", "#e6d3b2"];
const FRONT_Z = DEPOT_Z + BODY.depth / 2;
/** The number badge rides the roof ridge. */
const BADGE = { size: 0.34, at: new THREE.Vector3(0, 1.75, DEPOT_Z) };

const roofColor = ({ soga, nila, sage, gold }: GamePalette, index: number) => [soga, nila, sage, gold][index % 4];

function makeRoof(color: string) {
  const geometry = new THREE.CylinderGeometry(0.98, 0.98, BODY.depth + 0.25, 3);
  geometry.rotateX(-Math.PI / 2);
  const roof = shadowed(new THREE.Mesh(geometry, makeRisoMaterial({ color, halftone: 0.4 })));
  roof.scale.y = 0.45;
  roof.position.y = BODY.height + 0.04 + 0.49 * 0.45;
  return roof;
}

/** Sign text for the sign board (drawn over everything). */
export function makeSign(text: string, palette: GamePalette, border: string) {
  const { ink, paper } = palette;
  const sign = makeTextSprite(text, { size: 0.3, color: ink, background: paper, border });
  sign.material.depthTest = false;
  sign.renderOrder = 8;
  return sign;
}

/** Ledge above the door showing a roster warehouse's elements, one of each. */
function makeLedge(items: readonly string[], palette: GamePalette) {
  const group = new THREE.Group();
  const ledge = makeBlock(Math.max(0.6, items.length * 0.42 + 0.2), 0.05, 0.22, { color: "#7a5236" }, 0.02);
  const row = rowOfItems(items, palette);
  row.scale.setScalar(0.85);
  row.position.y = 0.07;
  group.add(ledge, row);
  group.position.set(0, 0.74, FRONT_Z + 0.12);
  return group;
}

interface Context {
  readonly labels: Labels;
  readonly universe: readonly string[];
  readonly palette: GamePalette;
}

export function makeDepot(specification: DepotSpecification, index: number, context: Context): Depot {
  const { palette, labels, universe } = context;
  const color = roofColor(palette, index);
  const group = pickable(new THREE.Group(), { role: "depot", index });
  const floor = makeBlock(1.9, 0.08, 1.8, { color: "#cbbb9b", halftone: 0.3 }, 0.05);
  floor.position.z = DEPOT_Z + 0.1;
  const body = makeBlock(BODY.width, BODY.height, BODY.depth, { color: WALLS[index % 3], halftone: 0.3 });
  body.position.z = DEPOT_Z;
  const roof = makeRoof(color);
  roof.position.z = DEPOT_Z;
  const door = makeBlock(0.52, 0.64, 0.06, { color: "#3a2a20", halftone: 0.2 }, 0.03);
  door.position.z = FRONT_Z;
  const badge = makeTextSprite(String(index + 1), {
    size: BADGE.size,
    color: palette.paper,
    background: color,
    border: palette.paper,
  });
  badge.material.depthTest = false;
  badge.position.copy(BADGE.at);
  const sign = signOf(specification, labels);
  // A sign on the board answers clicks for its warehouse.
  const signSprite = pickable(makeSign(`${index + 1} · ${sign}`, palette, color), { role: "depot", index });
  // Shelves of numbers would be too small to read; the sign already lists them.
  const items = specification.items ?? [];
  const ledge = specification.where || items.some(isNumeral) ? null : makeLedge(items, palette);
  group.add(floor, body, roof, door, badge, ...(ledge ? [ledge] : []));
  return {
    index,
    specification,
    set: extensionOf(specification, universe),
    sign,
    group,
    signs: [signSprite],
    body,
    badge,
    host: index,
  };
}

interface PlaceDepotAt {
  readonly x: number;
  readonly z: number;
  readonly scale: number;
}

/** Put a warehouse at `x, z` (root-local) at `scale`, its badge at text factor `f`; joined ones stay squat. */
export function placeDepot(depot: Depot, at: PlaceDepotAt, textFactor: number) {
  const { scale } = at;
  const { group, badge, index } = depot;
  group.position.set(at.x, 0, at.z);
  group.scale.set(scale, scale * (depot.host === index ? 1 : 0.9), scale);
  sizeText(badge, (PLAN.size.badge * textFactor) / scale);
}

/** Door position (root-local) where delivered crates disappear. */
export const doorOf = ({ group }: Depot) =>
  new THREE.Vector3(0, 0.1, FRONT_Z + 0.25).multiplyScalar(group.scale.x).add(group.position);
