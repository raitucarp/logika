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
  stage: IsoStage;
  spec: Spec;
  labels: Labels;
  state: SessionState;
  reasons: Reasons;
  toast: (text: string, tone: "good" | "bad" | "info") => void;
  penalize: (why: string) => void;
  /** A villager left the gate (news may arrive, the festival may be over). */
  housed: () => void;
  /** Anything changed: redraw, update the HUD, look for stuck states. */
  changed: () => void;
}

type Refusal = "same" | "alone" | "full" | "roof" | "labor" | "go";

const REFUSE = { alone: "refuseAlone", full: "refuseFull", roof: "refuseRoof", labor: "refuseLabor" } as const;

export function createActions(d: ActionDeps) {
  const { spec, labels, state } = d;

  const refuse = (text: string) => {
    shake(d.stage, 0.05, 0.2);
    d.toast(text, "bad");
  };

  /** A strict level judges every move on the spot. */
  const strictError = (id: string, plot: number) => {
    if (!spec.strict) return false;
    const err = placeError(relationNow(spec, state), state.houses, id, plot);
    if (!err) return false;
    const home = err.kind === "known" ? houseName(labels, state.houses[err.plot] ?? []) : "";
    d.penalize(explainPlace(labels, d.reasons, id, err, home));
    return true;
  };

  const moveTo = (id: string, plot: number) => {
    const from = homeOf(state.houses, id);
    const target = state.houses[plot];
    const outcome: Refusal = match({
      same: from === plot,
      alone: from >= 0 && !target && state.houses[from]?.length === 1,
      full: !!target && target.length >= HOUSE_CAP,
      roof: !target && state.roofs <= 0,
      labor: from >= 0 && state.labor <= 0,
    })
      .with({ same: true }, () => "same" as const)
      .with({ alone: true }, () => "alone" as const)
      .with({ full: true }, () => "full" as const)
      .with({ roof: true }, () => "roof" as const)
      .with({ labor: true }, () => "labor" as const)
      .otherwise(() => "go" as const);
    if (outcome === "same") {
      state.sel = null;
      return d.changed();
    }
    if (outcome !== "go") return refuse(fill(labels[REFUSE[outcome]], { x: id }));
    if (strictError(id, plot)) return;
    const houses = map(state.houses, (m, h) => (h === from && m ? without(m, id) : m));
    houses[plot] = [...(houses[plot] ?? []), id];
    const emptied = from >= 0 && houses[from]?.length === 0;
    const left = from >= 0 ? (state.houses[from] ?? []) : [];
    if (emptied) houses[from] = null;
    Object.assign(state, {
      houses,
      gate: from < 0 ? without(state.gate, id) : state.gate,
      roofs: state.roofs - (target ? 0 : 1) + (emptied ? 1 : 0),
      labor: state.labor - (from >= 0 ? 1 : 0),
      moves: state.moves + (from >= 0 ? 1 : 0),
      placed: state.placed + (from < 0 ? 1 : 0),
      sel: null,
    });
    const name = houseName(labels, houses[plot] ?? []);
    const text = match({ emptied, from: from >= 0, built: !target })
      .with({ emptied: true }, () => fill(labels.toastEmptied, { x: id, house: houseName(labels, left) }))
      .with({ built: true }, () => fill(labels.toastBuilt, { x: id, house: name }))
      .with({ from: true }, () => fill(labels.toastMoved, { x: id, house: name }))
      .otherwise(() => fill(labels.toastPlaced, { x: id, house: name }));
    d.toast(text, "info");
    if (from < 0) d.housed();
    d.changed();
  };

  /** The family of house `p` moves in with house `q`: [x] = [y], so their classes become one. */
  const merge = (p: number, q: number) => {
    const [a, b] = [state.houses[p], state.houses[q]];
    if (!a || !b || p === q) return;
    if (a.length + b.length > HOUSE_CAP) return refuse(fill(labels.refuseFull, { x: a[0] }));
    if (state.labor < a.length) return refuse(fill(labels.refuseMerge, { n: a.length }));
    if (strictError(a[0], q)) return;
    const houses = map(state.houses, (m, h) => (h === q ? [...b, ...a] : h === p ? null : m));
    Object.assign(state, { houses, roofs: state.roofs + 1, labor: state.labor - a.length, moves: state.moves + a.length, sel: null });
    d.toast(fill(labels.toastMerged, { x: houseName(labels, a), y: houseName(labels, b), n: a.length }), "good");
    d.changed();
  };

  return { moveTo, merge };
}

export type Actions = ReturnType<typeof createActions>;
