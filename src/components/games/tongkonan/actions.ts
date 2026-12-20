import { constant, findIndex, map, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { Descent } from "./descend";
import type { Flow } from "./flow";
import { parseFraction, valueOf } from "./fraction";
import type { Laying } from "./lay";
import type { Marks } from "./marks";
import type { Pairing } from "./parity";
import { bareCorners, CORNERS, type Verdict } from "./rules";
import type { Scene } from "./scene";
import { type SessionState, type Tool } from "./state";
import { sameTarget, type Target } from "./state-targets";
import type { Labels } from "./types";
import type { Corner } from "./rules";
import type { StepDirection } from "../engine/types";

interface Plaque {
  id: string;
}

export interface ActionDependencies {
  readonly labels: Labels;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly scene: Scene;
  readonly laying: Laying;
  readonly descent: Descent;
  readonly pairing: Pairing;
  readonly marks: Marks;
  readonly onHover: () => void;
}

const createCornerTarget = (corner: Corner) => ({ corner });
const whenLay = () => map(CORNERS, createCornerTarget);
const createBareTarget = (bareCorner: Corner) => ({ region: { kind: "bare" as const, corner: bareCorner } });
const whenParity = () => [{ floor: true }, { panel: true }];
const readValue = (id: string) => valueOf(parseFraction(id));
const createMarkTarget = (id: string) => ({ mark: id });
const otherwiseOptions = () => [];

/** Routes a tapped target, a pressed plaque, a digit key or a cursor step to the right action. */
export function createActions(actionDependencies: ActionDependencies) {
  const { labels, state, flow, scene, laying, descent, pairing, marks, onHover } = actionDependencies;
  const kind = () => flow.step().kind;

  const choose = (index: number) => {
    const step = flow.step();
    if (!flow.idle() || step.kind !== "choice") return;
    if (index === step.answer) return void flow.finish(step.win, null, 3.2);
    flow.mistake(step.why[index] || labels.choiceWrong, null);
  };

  const plaque = (id: string) => {
    const isRequestedPlaque = (plaque: Plaque) => plaque.id === id;
    scene.layer.plaques?.plaques.find(isRequestedPlaque)?.press();
    const cut = id.indexOf(":");
    const head = id.slice(0, cut);
    const rest = id.slice(cut + 1);
    const whenVerdict = () => laying.verdict(rest as Verdict);
    const whenPick = () => descent.plaque(rest === "overlap" ? "overlap" : "bare", bareCorners(state.placed)[0] ?? 1);
    const whenGuess = () => descent.guess(rest);
    const whenPar = () => {
      const whenFloor = () => pairing.floor();
      const whenPanel = () => pairing.panel();
      const otherwiseHalve = () => pairing.halve();
      return match(rest).with("floor", whenFloor).with("panel", whenPanel).otherwise(otherwiseHalve);
    };
    const whenTool = () => marks.setTool(rest as Tool);
    const whenOption = () => choose(Number(rest));
    const whenFill = () => marks.gold(null);
    match(head)
      .with("verdict", whenVerdict)
      .with("pick", whenPick)
      .with("guess", whenGuess)
      .with("par", whenPar)
      .with("tool", whenTool)
      .with("opt", whenOption)
      .with("fill", whenFill)
      .otherwise(constant(undefined));
  };

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.plaque) return plaque(target.plaque);
    if (target.corner !== undefined) return laying.corner(target.corner);
    if (target.region) return descent.pick(target.region);
    if (target.panel) return pairing.panel();
    if (target.floor) return pairing.floor();
    if (target.mark) return marks.click(target.mark);
    if (target.beam !== undefined) return marks.gold(target.beam);
  };

  /** Digits press the plaques in order; while laying, 1–4 are the corners. */
  const digit = (pressedNumber: number) => {
    const ids = map(scene.layer.plaques?.plaques ?? [], "id");
    if (pressedNumber <= ids.length) {
      plaque(ids[pressedNumber - 1]);
      return true;
    }
    if (kind() !== "lay" || pressedNumber > 4) return false;
    laying.corner(CORNERS[pressedNumber - 1]);
    return true;
  };

  /** The arrow keys walk over what the step lets the player touch. */
  const cursor = (direction: StepDirection) => {
    const whenDescend = () => [
      { region: { kind: "overlap" as const } },
      ...map(bareCorners(state.placed), createBareTarget),
    ];
    const whenSortOrLeastOrFill = () => map(sortBy(state.marks, readValue), createMarkTarget);
    const options: Target[] = match(kind())
      .with("lay", whenLay)
      .with("descend", whenDescend)
      .with("parity", whenParity)
      .with(P.union("sort", "least", "fill"), whenSortOrLeastOrFill)
      .otherwise(otherwiseOptions);
    if (options.length === 0) return;
    const isHoveredTarget = (target: Target) => sameTarget(target, state.hover);
    const index = findIndex(options, isHoveredTarget);
    const whenIndexBelowZero = () => (direction > 0 ? 0 : options.length - 1);
    state.hover =
      options[
        match(index)
          .when(constant(index < 0), whenIndexBelowZero)
          .otherwise(constant((index + direction + options.length) % options.length))
      ];
    onHover();
  };

  return { kind, tap, digit, cursor, plaque };
}

export type Actions = ReturnType<typeof createActions>;
