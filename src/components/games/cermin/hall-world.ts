import { filter, find, fromPairs, includes, map } from "lodash-es";
import type { CabinetSpecification, Specification, Tile, ItemSpecification } from "./types";

/**
 * Pure rules of the mirror hall. A cabinet is a set: its catalogue cords
 * point at its members. A cabinet with a rule φ must hold exactly the
 * things x (in its domain) with φ(x), i.e. it must equal {x | φ(x)}.
 */
export interface World {
  /** Cabinet id → ids of the things it holds. */
  readonly contents: Record<string, string[]>;
  /** Cabinets declared impossible: they do not exist. */
  readonly gone: string[];
  /** Where every cabinet stands. */
  readonly positions: Record<string, Tile>;
}

export const LEMARI = "lemari";

export const cabinetById = ({ cabinets }: Specification, id: string) => {
  const hasCabinetId = (cabinet: CabinetSpecification) => cabinet.id === id;
  return find(cabinets, hasCabinetId);
};

export const itemById = ({ items }: Specification, id: string) => {
  const hasItemId = (item: ItemSpecification) => item.id === id;
  return find(items, hasItemId);
};

export const isCabinet = (specification: Specification, id: string) => !!cabinetById(specification, id);

export const isRuled = (cabinet: CabinetSpecification | undefined) => !!cabinet?.rule;

export const initialWorld = ({ cabinets }: Specification): World => {
  const createContent = ({ id, contents }: CabinetSpecification): [string, string[]] => [id, contents ?? []];
  const createPosition = ({ id, at }: CabinetSpecification): [string, Tile] => [id, at];
  return {
    contents: fromPairs(map(cabinets, createContent)),
    gone: [],
    positions: fromPairs(map(cabinets, createPosition)),
  };
};

export const exists = ({ gone }: World, id: string) => !includes(gone, id);

/** Members a cabinet really holds (cords to vanished cabinets do not count). */
export const liveContents = (world: World, cab: string) => {
  const isExistingMember = (x: string) => exists(world, x);
  return filter(world.contents[cab] ?? [], isExistingMember);
};

export const has = (world: World, cab: string, x: string) => includes(liveContents(world, cab), x);

export const sameTile = (tile: Tile | null | undefined, otherTile: Tile | null | undefined) =>
  !!tile && !!otherTile && tile[0] === otherTile[0] && tile[1] === otherTile[1];

export const inHall = ({ hall }: Specification, [x, z]: Tile) =>
  !!hall && x >= hall.from[0] && x <= hall.to[0] && z >= hall.from[1] && z <= hall.to[1];

export const positionOf = (specification: Specification, { positions }: World, id: string): Tile | undefined =>
  positions[id] ?? itemById(specification, id)?.at;

export const tagsOf = (specification: Specification, id: string) =>
  isCabinet(specification, id) ? [LEMARI] : (itemById(specification, id)?.tags ?? []);
