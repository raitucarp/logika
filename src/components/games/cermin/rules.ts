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
  contents: Record<string, string[]>;
  /** Cabinets declared impossible: they do not exist. */
  gone: string[];
  /** Where every cabinet stands. */
  pos: Record<string, Tile>;
}

export interface CabinetResult {
  id: string;
  ok: boolean;
  missing: string[];
  extra: string[];
  paradox: boolean;
}

export const LEMARI = "lemari";

export const cabinetById = (spec: Spec, id: string) => find(spec.cabinets, (c) => c.id === id);
export const itemById = (spec: Spec, id: string) => find(spec.items, (i) => i.id === id);
export const isCabinet = (spec: Spec, id: string) => !!cabinetById(spec, id);
export const isRuled = (c: CabinetSpec | undefined) => !!c?.rule;

export const initialWorld = (spec: Spec): World => ({
  contents: fromPairs(map(spec.cabinets, (c) => [c.id, c.contents ?? []])),
  gone: [],
  pos: fromPairs(map(spec.cabinets, (c) => [c.id, c.at])),
});

export const exists = (world: World, id: string) => !includes(world.gone, id);

/** Members a cabinet really holds (cords to vanished cabinets do not count). */
export const liveContents = (world: World, cab: string) => filter(world.contents[cab] ?? [], (x) => exists(world, x));

export const has = (world: World, cab: string, x: string) => includes(liveContents(world, cab), x);

export const sameTile = (a: Tile | null | undefined, b: Tile | null | undefined) => !!a && !!b && a[0] === b[0] && a[1] === b[1];

export const inHall = (spec: Spec, [x, z]: Tile) =>
  !!spec.hall && x >= spec.hall.from[0] && x <= spec.hall.to[0] && z >= spec.hall.from[1] && z <= spec.hall.to[1];

export const posOf = (spec: Spec, world: World, id: string): Tile | undefined => world.pos[id] ?? itemById(spec, id)?.at;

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
    .with({ and: P.array() }, ({ and }) => every(and, (p) => satisfies(spec, world, x, p)))
    .with({ or: P.array() }, ({ or }) => some(or, (p) => satisfies(spec, world, x, p)))
    .otherwise(() => false);

/** Every thing that exists in the hall right now. */
export const everything = (spec: Spec, world: World) =>
  filter([...map(spec.cabinets, "id"), ...map(spec.items, "id")], (id) => exists(world, id));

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

export const withCord = (world: World, cab: string, x: string, on: boolean): World => ({
  ...world,
  contents: { ...world.contents, [cab]: on ? [...without(world.contents[cab] ?? [], x), x] : without(world.contents[cab] ?? [], x) },
});

/** The cabinet holds exactly what its rule demands among the others, and `C ∈ C` is set to `self`. */
const settled = (spec: Spec, world: World, cab: string, self: boolean): World => {
  const w = withCord(world, cab, cab, self);
  const others = without(required(spec, w, cab), cab);
  return { ...w, contents: { ...w.contents, [cab]: self ? [...others, cab] : others } };
};

/** Answers to "C ∈ C?" (true/false) under which a well-filled C agrees with its rule about itself. */
export const consistentSelf = (spec: Spec, world: World, cab: string) =>
  filter([false, true], (b) => agreesAt(spec, settled(spec, world, cab, b), cab, cab));

/** Russell's trap: both answers to "C ∈ C?" break C's own rule. */
export const paradoxical = (spec: Spec, world: World, cab: string) =>
  isRuled(cabinetById(spec, cab)) && exists(world, cab) && consistentSelf(spec, world, cab).length === 0;

export const evaluateCabinet = (spec: Spec, world: World, cab: string): CabinetResult => {
  const need = required(spec, world, cab);
  const held = liveContents(world, cab);
  const missing = difference(need, held);
  const extra = difference(held, need);
  return { id: cab, ok: missing.length + extra.length === 0, missing, extra, paradox: paradoxical(spec, world, cab) };
};

export function evaluate(spec: Spec, world: World) {
  const ruled = filter(spec.cabinets, (c) => isRuled(c) && exists(world, c.id));
  const results = map(ruled, (c) => evaluateCabinet(spec, world, c.id));
  return { results, fixed: filter(results, "ok").length, total: results.length, win: every(results, "ok") };
}

export type Evaluation = ReturnType<typeof evaluate>;
