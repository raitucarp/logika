import { constant, map, range } from "lodash-es";
import { extensionOf, signOf, type DepotLike } from "../../dermaga/rules";
import type { DepotSpecification, Labels, Specification } from "../../dermaga/types";
import type { HarbourCrate, HarbourRules, HarbourState, HarbourWarehouse } from "./harbour-types";

export function createRules(specification: Specification, labels: Labels): HarbourRules {
  const universe = specification.universe ?? [];
  const toWarehouse = (depot: DepotSpecification, index: number): HarbourWarehouse => ({
    index,
    specification: depot,
    set: extensionOf(depot, universe),
    sign: signOf(depot, labels),
  });
  return { specification, labels, warehouses: map(specification.depots, toWarehouse) };
}

const ownLine = (index: number) => [index];

export function createState({ specification, warehouses }: HarbourRules): HarbourState {
  const indexes = range(warehouses.length);
  return {
    now: 0,
    time: 0,
    lives: specification.lives,
    mistakes: 0,
    resolved: 0,
    spawned: 0,
    clock: specification.belt > 0 ? specification.every : 0,
    crates: [],
    departures: [],
    marks: [],
    nextMarkId: 0,
    hosts: indexes,
    signLines: map(indexes, ownLine),
    joinedAt: map(indexes, constant(null)),
    selected: null,
    picked: null,
    isOver: false,
    pendingWin: null,
    shakenAt: null,
  };
}

/** The warehouses as the pure set rules see them, with their joins from the state. */
export const depotsOf = ({ warehouses }: HarbourRules, { hosts }: HarbourState): DepotLike[] => {
  const withHost = (warehouse: HarbourWarehouse): DepotLike => ({ ...warehouse, host: hosts[warehouse.index] });
  return map(warehouses, withHost);
};

export const isBusy = ({ busyUntil }: HarbourCrate, now: number) => now < busyUntil;
