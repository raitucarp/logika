import { filter, find, reject, some } from "lodash-es";
import { match } from "ts-pattern";
import type { SimState } from "./sim-types";

/** Building and selling towers (no rendering here). */

const REFUND = 0.6;

export type BuildResult = "built" | "poor" | "occupied";

export function build(state: SimState, towerIndex: number, pad: number): BuildResult {
  const spec = state.spec.towers[towerIndex];
  const [x, z] = state.spec.pads[pad];
  return match({ isOccupied: some(state.towers, { pad }), isPoor: state.coins < spec.cost })
    .with({ isOccupied: true }, () => "occupied" as const)
    .with({ isPoor: true }, () => "poor" as const)
    .otherwise(() => {
      state.coins -= spec.cost;
      state.towers = [...state.towers, { id: state.nextId++, spec, pad, tile: { x, z }, cooldown: 0 }];
      return "built" as const;
    });
}

export const refundOf = (cost: number) => Math.floor(cost * REFUND);

/** Sell the tower on `pad`; a serpent it held swims on. Returns the refund. */
export function sell(state: SimState, pad: number): number {
  const tower = find(state.towers, { pad });
  if (!tower) return 0;
  filter(state.units, { heldBy: tower.id }).forEach((unit) => {
    unit.heldBy = null;
  });
  state.towers = reject(state.towers, { pad });
  const refund = refundOf(tower.spec.cost);
  state.coins += refund;
  return refund;
}
