import { difference, every, filter, find, fromPairs, includes, map, some, without } from "lodash-es";
import { P, match } from "ts-pattern";
import type { CabinetSpec, Pred, Spec, Tile } from "./types";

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
  readonly pos: Record<string, Tile>;
}

export interface CabinetResult {
  readonly id: string;
  readonly isOk: boolean;
  readonly missing: string[];
  readonly extra: string[];
  readonly isParadox: boolean;
}

export const LEMARI = "lemari";

export const cabinetById = ({ cabinets }: Spec, id: string) => find(cabinets, (cabinet) => cabinet.id === id);
export const itemById = ({ items }: Spec, id: string) => find(items, (item) => item.id === id);
export const isCabinet = (spec: Spec, id: string) => !!cabinetById(spec, id);
export const isRuled = (cabinet: CabinetSpec | undefined) => !!cabinet?.rule;

export const initialWorld = ({ cabinets }: Spec): World => ({
  contents: fromPairs(map(cabinets, ({ id, contents }) => [id, contents ?? []])),
  gone: [],
  pos: fromPairs(map(cabinets, ({ id, at }) => [id, at])),
});

export const exists = ({ gone }: World, id: string) => !includes(gone, id);

/** Members a cabinet really holds (cords to vanished cabinets do not count). */
export const liveContents = (world: World, cab: string) => filter(world.contents[cab] ?? [], (x) => exists(world, x));

export const has = (world: World, cab: string, x: string) => includes(liveContents(world, cab), x);

export const sameTile = (tile: Tile | null | undefined, otherTile: Tile | null | undefined) => !!tile && !!otherTile && tile[0] === otherTile[0] && tile[1] === otherTile[1];

export const inHall = ({ hall }: Spec, [x, z]: Tile) =>
  !!hall && x >= hall.from[0] && x <= hall.to[0] && z >= hall.from[1] && z <= hall.to[1];

export const posOf = (spec: Spec, { pos }: World, id: string): Tile | undefined => pos[id] ?? itemById(spec, id)?.at;

const tagsOf = (spec: Spec, id: string) => (isCabinet(spec, id) ? [LEMARI] : (itemById(spec, id)?.tags ?? []));

/** φ(x) in the current state of the hall. */
export const satisfies = (spec: Spec, world: World, x: string, pred: Pred): boolean =>
  match(pred)
    .with({ tag: P.string }, ({ tag }) => includes(tagsOf(spec, x), tag))
    .with({ self: true }, () => isCabinet(spec, x) && has(world, x, x))
    .with({ holds: P.string }, ({ holds }) => isCabinet(spec, x) && has(world, x, holds))
    .with({ heldBy: P.string }, ({ heldBy }) => has(world, heldBy, x))
    .with({ empty: true }, () => isCabinet(spec, x) && liveContents(world, x).length === 0)
    .with({ is: P.array() }, ({ is }) => includes(is, x))
    .with({ not: P.nonNullable }, ({ not }) => !satisfies(spec, world, x, not))
    .with({ and: P.array() }, ({ and }) => every(and, (pred) => satisfies(spec, world, x, pred)))
    .with({ or: P.array() }, ({ or }) => some(or, (pred) => satisfies(spec, world, x, pred)))
    .otherwise(() => false);

/** Every thing that exists in the hall right now. */
export const everything = ({ cabinets, items }: Spec, world: World) =>
  filter([...map(cabinets, "id"), ...map(items, "id")], (id) => exists(world, id));

/** Is x among the things the cabinet's rule looks at? */
export const inDomain = (spec: Spec, world: World, cab: string, x: string) => {
  const rule = cabinetById(spec, cab)?.rule;
  const at = posOf(spec, world, x);
  return !!rule && exists(world, x) && (!rule.inHall || (!!at && inHall(spec, at)));
};

/** The members the rule demands: {x | φ(x)} (restricted to the hall when asked). */
export const required = (spec: Spec, world: World, cab: string) => {
  const rule = cabinetById(spec, cab)?.rule;
  return rule ? filter(everything(spec, world), (x) => inDomain(spec, world, cab, x) && satisfies(spec, world, x, rule.pred)) : [];
};

/** Does the cabinet hold x exactly when its rule says so? */
export const agreesAt = (spec: Spec, world: World, cab: string, x: string) => {
  const rule = cabinetById(spec, cab)?.rule;
  return !rule || has(world, cab, x) === (inDomain(spec, world, cab, x) && satisfies(spec, world, x, rule.pred));
};

export const withCord = (world: World, cab: string, x: string, isOn: boolean): World => ({
  ...world,
  contents: { ...world.contents, [cab]: isOn ? [...without(world.contents[cab] ?? [], x), x] : without(world.contents[cab] ?? [], x) },
});

/** The cabinet holds exactly what its rule demands among the others, and `C ∈ C` is set to `self`. */
const settled = (spec: Spec, world: World, cab: string, isSelfListed: boolean): World => {
  const currentWorld = withCord(world, cab, cab, isSelfListed);
  const others = without(required(spec, currentWorld, cab), cab);
  return { ...currentWorld, contents: { ...currentWorld.contents, [cab]: isSelfListed ? [...others, cab] : others } };
};

/** Answers to "C ∈ C?" (true/false) under which a well-filled C agrees with its rule about itself. */
export const consistentSelf = (spec: Spec, world: World, cab: string) =>
  filter([false, true], (isOtherTrue) => agreesAt(spec, settled(spec, world, cab, isOtherTrue), cab, cab));

/** Russell's trap: both answers to "C ∈ C?" break C's own rule. */
export const paradoxical = (spec: Spec, world: World, cab: string) =>
  isRuled(cabinetById(spec, cab)) && exists(world, cab) && consistentSelf(spec, world, cab).length === 0;

export const evaluateCabinet = (spec: Spec, world: World, cab: string): CabinetResult => {
  const need = required(spec, world, cab);
  const held = liveContents(world, cab);
  const missing = difference(need, held);
  const extra = difference(held, need);
  return { id: cab, isOk: missing.length + extra.length === 0, missing, extra, isParadox: paradoxical(spec, world, cab) };
};

export function evaluate(spec: Spec, world: World) {
  const ruled = filter(spec.cabinets, (cabinet) => isRuled(cabinet) && exists(world, cabinet.id));
  const results = map(ruled, ({ id }) => evaluateCabinet(spec, world, id));
  return { results, fixed: filter(results, "isOk").length, total: results.length, isWin: every(results, "isOk") };
}

export type Evaluation = ReturnType<typeof evaluate>;
