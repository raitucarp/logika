import * as THREE from "three";
import { map, sum } from "lodash-es";
import { match } from "ts-pattern";
import type { Base } from "./types";

/**
 * Where things stand, in the site's own frame: the site group is turned 45°
 * so local x runs straight across the screen, y up the screen, and +z toward
 * the viewer. The banyan grows in the plane z = 0 from its trunk at the soil;
 * the seed tray lies in front, the papan tarombo stands beside or in front.
 */

export const SITE_TURN = Math.PI / 4;
export const ROOT_Y = 0.8;
/** Climb window: Bonar's knot stands this high above the soil. */
export const CLIMB = { y: 0.9 };

/**
 * World sizes of in-world text, before the plan's text scale. A glyph is 2/3
 * of a sprite's height; the planner (plan-pick.ts) picks the scale from the
 * pixels a world unit gets on a reference canvas.
 */
export const TEXT = { knot: 0.28, line: 0.27, title: 0.31, button: 0.29, chip: 0.28, tag: 0.27 };
export const TEXT_MIN = 0.27;

const whenBinary = () => ({ span: 8.4, arity: 2, mid: 0.5 });
const whenNat = () => ({ span: 10.2, arity: 3, mid: 2 });

/** Address trees: each symbol moves a knot by a shrinking offset (halves for {0,1}*, thirds for ℕ*). */
export function addressPosition(base: Base, address: string) {
  const { span, arity, mid } = match(base).with("binary", whenBinary).with("nat", whenNat).exhaustive();
  const measureSymbolOffset = (symbol: string, index: number) => (Number(symbol) - mid) * (span / arity ** (index + 1));
  const x = sum(map(address.split(""), measureSymbolOffset));
  return new THREE.Vector3(x, ROOT_Y + address.length * 1.2, 0);
}
