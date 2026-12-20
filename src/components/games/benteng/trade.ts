import { filter, find, reject, some } from "lodash-es";
import { match } from "ts-pattern";
import type { SimulationState, Unit } from "./simulation-types";

/** Building and selling towers (no rendering here). */

const REFUND = 0.6;

export type BuildResult = "built" | "poor" | "occupied";

const whenOccupied = () => "occupied" as const;
const whenPoor = () => "poor" as const;

export function build(state: SimulationState, towerIndex: number, pad: number): BuildResult {
  const specification = state.specification.towers[towerIndex];
  const [x, z] = state.specification.pads[pad];
  const otherwiseBuildTower = () => {
    state.coins -= specification.cost;
    state.towers = [...state.towers, { id: state.nextId++, specification, pad, tile: { x, z }, cooldown: 0 }];
    return "built" as const;
  };
  return match({ isOccupied: some(state.towers, { pad }), isPoor: state.coins < specification.cost })
    .with({ isOccupied: true }, whenOccupied)
    .with({ isPoor: true }, whenPoor)
    .otherwise(otherwiseBuildTower);
}

export const refundOf = (cost: number) => Math.floor(cost * REFUND);

const setUnitHeldBy = (unit: Unit) => {
  unit.heldBy = null;
};

/** Sell the tower on `pad`; a serpent it held swims on. Returns the refund. */
export function sell(state: SimulationState, pad: number): number {
  const tower = find(state.towers, { pad });
  if (!tower) return 0;
  filter(state.units, { heldBy: tower.id }).forEach(setUnitHeldBy);
  state.towers = reject(state.towers, { pad });
  const refund = refundOf(tower.specification.cost);
  state.coins += refund;
  return refund;
}
