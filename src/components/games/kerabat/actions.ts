import { map, without } from "lodash-es";
import { match } from "ts-pattern";
import { shake } from "../engine";
import type { IsoStage } from "../engine";
import { homeOf, placeError } from "./rules";
import { relationNow, type SessionState } from "./state";
import { explainPlace, fill, houseName, type Reasons } from "./text";
import { HOUSE_CAP, type Labels, type Spec } from "./types";

/**
 * Moving people around the village: a villager walks from the gate (free) or
 * from another house (one unit of labour) into a house, or onto an empty
 * plot where a new house goes up (one roof). A whole house can move in
 * with another (labour per person). A house left empty is taken down and its
 * roof goes back to the carpenter: an empty house is never a class.
 */

export interface ActionDeps {
  readonly stage: IsoStage;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly reasons: Reasons;
  readonly toast: (text: string, tone: "good" | "bad" | "info") => void;
  readonly penalize: (why: string) => void;
  /** A villager left the gate (news may arrive, the festival may be over). */
  readonly housed: () => void;
  /** Anything changed: redraw, update the HUD, look for stuck states. */
  readonly changed: () => void;
}

type Refusal = "same" | "alone" | "full" | "roof" | "labor" | "go";

const REFUSE = { alone: "refuseAlone", full: "refuseFull", roof: "refuseRoof", labor: "refuseLabor" } as const;

export function createActions(actionDeps: ActionDeps) {
  const { spec, labels, state, stage, toast, penalize, reasons, changed, housed } = actionDeps;

  const refuse = (text: string) => {
    shake(stage, 0.05, 0.2);
    toast(text, "bad");
  };

  /** A strict level judges every move on the spot. */
  const strictError = (id: string, plot: number) => {
    if (!spec.strict) return false;
    const err = placeError(relationNow(spec, state), state.houses, id, plot);
    if (!err) return false;
    const home = err.kind === "known" ? houseName(labels, state.houses[err.plot] ?? []) : "";
    penalize(explainPlace(labels, reasons, id, err, home));
    return true;
  };

  const moveTo = (id: string, plot: number) => {
    const from = homeOf(state.houses, id);
    const target = state.houses[plot];
    const outcome: Refusal = match({
      isSame: from === plot,
      isAlone: from >= 0 && !target && state.houses[from]?.length === 1,
      isFull: !!target && target.length >= HOUSE_CAP,
      isRoof: !target && state.roofs <= 0,
      isLabor: from >= 0 && state.labor <= 0,
    })
      .with({ isSame: true }, () => "same" as const)
      .with({ isAlone: true }, () => "alone" as const)
      .with({ isFull: true }, () => "full" as const)
      .with({ isRoof: true }, () => "roof" as const)
      .with({ isLabor: true }, () => "labor" as const)
      .otherwise(() => "go" as const);
    if (outcome === "same") {
      state.sel = null;
      return changed();
    }
    if (outcome !== "go") return refuse(fill(labels[REFUSE[outcome]], { x: id }));
    if (strictError(id, plot)) return;
    const houses = map(state.houses, (house, h) => (h === from && house ? without(house, id) : house));
    houses[plot] = [...(houses[plot] ?? []), id];
    const isEmptied = from >= 0 && houses[from]?.length === 0;
    const left = from >= 0 ? (state.houses[from] ?? []) : [];
    if (isEmptied) houses[from] = null;
    Object.assign(state, {
      houses,
      gate: from < 0 ? without(state.gate, id) : state.gate,
      roofs: state.roofs - (target ? 0 : 1) + (isEmptied ? 1 : 0),
      labor: state.labor - (from >= 0 ? 1 : 0),
      moves: state.moves + (from >= 0 ? 1 : 0),
      placed: state.placed + (from < 0 ? 1 : 0),
      sel: null,
    });
    const name = houseName(labels, houses[plot] ?? []);
    const text = match({ isEmptied, isFrom: from >= 0, isBuilt: !target })
      .with({ isEmptied: true }, () => fill(labels.toastEmptied, { x: id, house: houseName(labels, left) }))
      .with({ isBuilt: true }, () => fill(labels.toastBuilt, { x: id, house: name }))
      .with({ isFrom: true }, () => fill(labels.toastMoved, { x: id, house: name }))
      .otherwise(() => fill(labels.toastPlaced, { x: id, house: name }));
    toast(text, "info");
    if (from < 0) housed();
    changed();
  };

  /** The family of house `p` moves in with house `q`: [x] = [y], so their classes become one. */
  const merge = (p: number, q: number) => {
    const [a, b] = [state.houses[p], state.houses[q]];
    if (!a || !b || p === q) return;
    if (a.length + b.length > HOUSE_CAP) return refuse(fill(labels.refuseFull, { x: a[0] }));
    if (state.labor < a.length) return refuse(fill(labels.refuseMerge, { n: a.length }));
    if (strictError(a[0], q)) return;
    const houses = map(state.houses, (house, h) => match(h)
      .when(() => h === q, () => [...b, ...a])
      .when(() => h === p, () => null)
      .otherwise(() => house));
    Object.assign(state, { houses, roofs: state.roofs + 1, labor: state.labor - a.length, moves: state.moves + a.length, sel: null });
    toast(fill(labels.toastMerged, { x: houseName(labels, a), y: houseName(labels, b), n: a.length }), "good");
    changed();
  };

  return { moveTo, merge };
}

export type Actions = ReturnType<typeof createActions>;
