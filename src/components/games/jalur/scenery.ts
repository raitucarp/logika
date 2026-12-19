import * as THREE from "three";
import { clamp, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { clanColor, makeUmar, makeWaiting } from "./people";
import { HULL, JALUR_Z } from "./plan";

/**
 * The Kuantan river around the pieces (never framed by the camera): moving
 * water, the far bank with coconut-green trees, a spectators' pavilion and
 * umbul-umbul flags that slide past while the jalur races, the near bank
 * with Atuk Umar beside the waiting clans, and the guest or rival jalur
 * further out on the river.
 */

export interface Bounds {
  readonly x0: number;
  readonly x1: number;
  readonly bank: number;
  readonly z0: number;
  readonly z1: number;
  /** Where Atuk Umar stands (beside the bank of clans). */
  readonly umar: { readonly x: number; readonly z: number };
}

const SAND = "#d8c49a";
const GRASS = "#7d9a5a";
const WOOD = "#5e3720";
const FAR_Z = JALUR_Z - 2.7;

function flagPole(color: string, palette: GamePalette) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), makeRisoMaterial({ color: palette.paperDeep, halftone: 0.2 }));
  pole.position.y = 0.9;
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.02), makeRisoMaterial({ color, halftone: 0.3 }));
  flag.position.set(0.08, 1.3, 0);
  group.add(pole, flag);
  return shadowed(group);
}

function pavilion(palette: GamePalette) {
  const group = new THREE.Group();
  const deck = makeBlock(1.8, 0.5, 1, { color: WOOD, halftone: 0.4 }, 0.04);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.6, 4), makeRisoMaterial({ color: palette.soga, halftone: 0.35 }));
  roof.position.y = 1.35;
  roof.rotation.y = Math.PI / 4;
  const posts = map([-0.8, 0.8], (x) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), makeRisoMaterial({ color: WOOD }));
    mesh.position.set(x, 0.8, 0);
    return mesh;
  });
  group.add(deck, roof, ...posts);
  return shadowed(group);
}

/** A jalur of another village: hull and a few rowers, sliding ahead or behind with the race. */
function otherJalur(palette: GamePalette) {
  const group = new THREE.Group();
  const hull = makeBlock(6, HULL.h * 0.8, HULL.d * 0.7, { color: "#3b2a1d", halftone: 0.4 }, 0.08);
  const stripe = makeBlock(6, 0.06, 0.03, { color: palette.nila, halftone: 0.25 }, 0.01);
  stripe.position.set(0, HULL.h * 0.55, HULL.d * 0.35);
  const crew = map(range(6), (index) => {
    const waiting = makeWaiting(clanColor(palette, 1));
    waiting.position.set(-2.5 + index, HULL.h * 0.7, 0);
    return waiting;
  });
  group.add(hull, stripe, ...crew);
  return group;
}

export function buildScenery(bounds: Bounds, palette: GamePalette, shouldShowOther: boolean) {
  const { nila, sage } = palette;
  const group = new THREE.Group();
  const { x0, x1, bank, z1 } = bounds;
  const cx = (x0 + x1) / 2;
  const width = x1 - x0 + 8;
  const waterGeo = new THREE.PlaneGeometry(width, bank - FAR_Z);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeo, makeWaterMaterial(nila, palette.water, 0.95));
  water.position.set(cx, 0.08, (bank + FAR_Z) / 2);
  const near = makeBlock(width, 0.4, z1 - bank, { color: SAND, halftone: 0.35 }, 0.1);
  near.position.set(cx, -0.38, (bank + z1) / 2);
  const far = makeBlock(width, 0.5, 2.6, { color: GRASS, halftone: 0.4 }, 0.1);
  far.position.set(cx, -0.3, FAR_Z - 1.3);
  const umar = makeUmar(palette);
  umar.position.set(bounds.umar.x, 0, bounds.umar.z);
  const other = otherJalur(palette);
  other.position.set(cx, 0, JALUR_Z - 1.45);
  other.visible = shouldShowOther;
  // Far-bank props, spaced evenly and wrapped around as the jalur races past them.
  const span = width;
  const props = map(range(9), (index) => {
    const node = match(index)
      .when(() => index % 3 === 0, () => makeTree(sage, WOOD, 1.7))
      .when(() => index === 4, () => pavilion(palette))
      .otherwise(() => flagPole(clanColor(palette, index), palette));
    node.position.set(0, 0, FAR_Z - 0.5 - (index % 2) * 0.6);
    return { obj: node, base: x0 - 4 + (index * span) / 9 };
  });
  group.add(water, near, far, umar, other, ...map(props, "obj"));
  group.traverse(({ userData }) => (userData.noFrame = true));

  const wrap = (x: number) => x0 - 4 + ((((x - (x0 - 4)) % span) + span) % span);
  /** `travel`: distance rowed so far; `lead`: rival course minus ours (null: the other jalur idles). */
  const tick = (elapsed: number, travel: number, lead: number | null) => {
    props.forEach(({ obj, base }) => (obj.position.x = wrap(base - travel)));
    umar.rotation.y = 0.6 + Math.sin(elapsed * 0.5) * 0.3;
    other.position.x = cx + (lead === null ? Math.sin(elapsed * 0.2) * 0.6 : clamp(lead * 14, -(x1 - x0) / 2, (x1 - x0) / 2));
    other.position.y = Math.sin(elapsed * 1.4 + 1) * 0.02;
  };
  return { group, tick };
}
