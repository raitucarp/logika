import * as THREE from "three";
import { makeBlock, makeRisoMaterial, makeTextSprite, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { rowOfItems } from "./items";
import { DEPOT_Z, depotX } from "./layout";
import { extensionOf, signOf } from "./rules";
import type { Depot, DepotSpec, Labels } from "./types";

const BODY = { w: 1.5, h: 1.0, d: 1.25 };
const WALLS = ["#ecdfc3", "#dccaa6", "#e6d3b2"];
const FRONT_Z = DEPOT_Z + BODY.d / 2;
export const SIGN_Y = 1.95;
export const SIGN_STEP = 0.36;

const roofColor = (palette: GamePalette, index: number) => [palette.soga, palette.nila, palette.sage, palette.gold][index % 4];

function makeRoof(color: string) {
  const geo = new THREE.CylinderGeometry(0.98, 0.98, BODY.d + 0.25, 3);
  geo.rotateX(-Math.PI / 2);
  const roof = shadowed(new THREE.Mesh(geo, makeRisoMaterial({ color, halftone: 0.4 })));
  roof.scale.y = 0.45;
  roof.position.y = BODY.h + 0.04 + 0.49 * 0.45;
  return roof;
}

/** Floating sign that always stays readable (drawn over the roofs). */
export function makeSign(text: string, palette: GamePalette, border: string) {
  const sign = makeTextSprite(text, { size: 0.3, color: palette.ink, background: palette.paper, border });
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

export function makeDepot(
  spec: DepotSpec,
  index: number,
  count: number,
  ctx: { labels: Labels; universe: readonly string[]; palette: GamePalette }
): Depot {
  const { palette } = ctx;
  const color = roofColor(palette, index);
  const group = pickable(new THREE.Group(), { role: "depot", index });
  const floor = makeBlock(1.9, 0.08, 1.8, { color: "#cbbb9b", halftone: 0.3 }, 0.05);
  floor.position.z = DEPOT_Z + 0.1;
  const body = makeBlock(BODY.w, BODY.h, BODY.d, { color: WALLS[index % 3], halftone: 0.3 });
  body.position.z = DEPOT_Z;
  const roof = makeRoof(color);
  roof.position.z = DEPOT_Z;
  const door = makeBlock(0.52, 0.64, 0.06, { color: "#3a2a20", halftone: 0.2 }, 0.03);
  door.position.z = FRONT_Z;
  const badge = makeTextSprite(String(index + 1), { size: 0.34, color: palette.paper, background: color, border: palette.paper });
  badge.material.depthTest = false;
  badge.position.set(-0.55, BODY.h + 0.2, FRONT_Z + 0.2);
  const sign = signOf(spec, ctx.labels);
  const signSprite = makeSign(`${index + 1} · ${sign}`, palette, color);
  signSprite.position.y = SIGN_Y;
  group.add(floor, body, roof, door, badge, signSprite);
  if (!spec.where) group.add(makeLedge(spec.items ?? [], palette));
  group.position.x = depotX(index, count);
  return {
    index,
    spec,
    set: extensionOf(spec, ctx.universe),
    sign,
    group,
    signs: [signSprite],
    body,
    host: index,
  };
}

/** Door position in world space where delivered crates disappear. */
export const doorOf = (depot: Depot) => new THREE.Vector3(depot.group.position.x, 0.1, FRONT_Z + 0.25);
