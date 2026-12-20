import { constant, map, without } from "lodash-es";
import { match } from "ts-pattern";
import { shake } from "../engine";
import type { IsometricStage } from "../engine";
import { homeOf, placeError } from "./rules";
import { relationNow } from "./state";
import { type SessionState } from "./session-types";
import { explainPlace, fill, houseName, type Reasons } from "./text";
import { HOUSE_CAP, type Labels, type Specification } from "./types";
import type { ToastTone } from "../engine/types";

/**
 * Moving people around the village: a villager walks from the gate (free) or
 * from another house (one unit of labour) into a house, or onto an empty
 * plot where a new house goes up (one roof). A whole house can move in
 * with another (labour per person). A house left empty is taken down and its
 * roof goes back to the carpenter: an empty house is never a class.
 */

export interface ActionDependencies {
  readonly stage: IsometricStage;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly reasons: Reasons;
  readonly toast: (text: string, tone: ToastTone) => void;
  readonly penalize: (why: string) => void;
  /** A villager left the gate (news may arrive, the festival may be over). */
  readonly housed: () => void;
  /** Anything changed: redraw, update the HUD, look for stuck states. */
  readonly changed: () => void;
}

type Refusal = "same" | "alone" | "full" | "roof" | "labor" | "go";

const REFUSE = { alone: "refuseAlone", full: "refuseFull", roof: "refuseRoof", labor: "refuseLabor" } as const;

const whenSame = () => "same" as const;
const whenAlone = () => "alone" as const;
const whenFull = () => "full" as const;
const whenRoof = () => "roof" as const;
const whenLabor = () => "labor" as const;
const otherwiseOutcome = () => "go" as const;

export function createActions(actionDependencies: ActionDependencies) {
  const { specification, labels, state, stage, toast, penalize, reasons, changed, housed } = actionDependencies;

  const refuse = (text: string) => {
    shake(stage, 0.05, 0.2);
    toast(text, "bad");
  };

  /** A strict level judges every move on the spot. */
  const strictError = (id: string, plot: number) => {
    if (!specification.strict) return false;
    const error = placeError(relationNow(specification, state), state.houses, id, plot);
    if (!error) return false;
    const home = error.kind === "known" ? houseName(labels, state.houses[error.plot] ?? []) : "";
    penalize(explainPlace(labels, reasons, id, error, home));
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
      .with({ isSame: true }, whenSame)
      .with({ isAlone: true }, whenAlone)
      .with({ isFull: true }, whenFull)
      .with({ isRoof: true }, whenRoof)
      .with({ isLabor: true }, whenLabor)
      .otherwise(otherwiseOutcome);
    if (outcome === "same") {
      state.selected = null;
      return changed();
    }
    if (outcome !== "go") return refuse(fill(labels[REFUSE[outcome]], { x: id }));
    if (strictError(id, plot)) return;
    const removeMovedVillager = (house: string[] | null, index: number) =>
      index === from && house ? without(house, id) : house;
    const houses = map(state.houses, removeMovedVillager);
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
      selected: null,
    });
    const name = houseName(labels, houses[plot] ?? []);
    const whenEmptied = () => fill(labels.toastEmptied, { x: id, house: houseName(labels, left) });
    const whenBuilt = () => fill(labels.toastBuilt, { x: id, house: name });
    const whenFrom = () => fill(labels.toastMoved, { x: id, house: name });
    const otherwiseText = () => fill(labels.toastPlaced, { x: id, house: name });
    const text = match({ isEmptied, isFrom: from >= 0, isBuilt: !target })
      .with({ isEmptied: true }, whenEmptied)
      .with({ isBuilt: true }, whenBuilt)
      .with({ isFrom: true }, whenFrom)
      .otherwise(otherwiseText);
    toast(text, "info");
    if (from < 0) housed();
    changed();
  };

  /** The family of house `p` moves in with house `q`: [x] = [y], so their classes become one. */
  const merge = (numerator: number, denominator: number) => {
    const [first, second] = [state.houses[numerator], state.houses[denominator]];
    if (!first || !second || numerator === denominator) return;
    if (first.length + second.length > HOUSE_CAP) return refuse(fill(labels.refuseFull, { x: first[0] }));
    if (state.labor < first.length) return refuse(fill(labels.refuseMerge, { n: first.length }));
    if (strictError(first[0], denominator)) return;
    const joinHouses = (house: string[] | null, index: number) => {
      const whenDenominator = () => [...second, ...first];
      return match(index)
        .when(constant(index === denominator), whenDenominator)
        .when(constant(index === numerator), constant(null))
        .otherwise(constant(house));
    };
    const houses = map(state.houses, joinHouses);
    Object.assign(state, {
      houses,
      roofs: state.roofs + 1,
      labor: state.labor - first.length,
      moves: state.moves + first.length,
      selected: null,
    });
    toast(
      fill(labels.toastMerged, { x: houseName(labels, first), y: houseName(labels, second), n: first.length }),
      "good"
    );
    changed();
  };

  return { moveTo, merge };
}

export type Actions = ReturnType<typeof createActions>;
