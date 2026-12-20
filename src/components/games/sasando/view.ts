import { includes, times } from "lodash-es";
import { match } from "ts-pattern";
import type { StringLook } from "./board";
import { pictureOf } from "./picture";
import type { PlaqueLook } from "./plaques";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { Labels, Specification, Step } from "./types";

const listPairPlaques = (id: string) => [`L:${id}`, `R:${id}`];
const toStringPlaque = (id: string) => `S:${id}`;
const otherwiseNoneChosen = () => ({ on: [], used: [] });

/** Keeps the workshop in step with the session state: the picture, the strings' looks and the plaques' looks. */

/** Ids of the plaques that are currently chosen (green) or settled (grey). */
function plaqueState(step: Step, state: SessionState): { on: string[]; used: string[] } {
  const whenDigits = () => ({ on: state.candidateDigit === null ? [] : [`d${state.candidateDigit}`], used: [] });
  const whenPair = () => ({
    on: [state.left ? `L:${state.left}` : "", state.right ? `R:${state.right}` : ""],
    used: state.settled.flatMap(listPairPlaques),
  });
  const whenMix = () => ({ on: state.picks.map(toStringPlaque), used: [] });
  const whenOrder = () => ({ on: [], used: state.settled.map(toStringPlaque) });
  return match(step)
    .with({ kind: "digits" }, whenDigits)
    .with({ kind: "pair" }, whenPair)
    .with({ kind: "mix" }, whenMix)
    .with({ kind: "order" }, whenOrder)
    .otherwise(otherwiseNoneChosen);
}

const whenInUsed = () => "used" as const;
const whenInOn = () => "on" as const;
const whenHovered = () => "hot" as const;
const otherwisePlain = () => "plain" as const;

export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { apply, layer, setLooks } = scene;
  const { steps } = specification;
  const synchronize = (state: SessionState) => {
    const step = steps[state.step] ?? steps[0];
    const picture = pictureOf(labels, step, state);
    apply(picture);
    const { plan } = layer;
    const chooseStringLook = (index: number): StringLook => {
      if (index >= step.turns) return "ghost";
      if (includes(picture.lit, index)) return picture.litTone === "bad" ? "bad" : "good";
      if (state.hover?.turn === index) return "hover";
      return index < picture.heard ? "heard" : "waiting";
    };
    const looks = times((plan?.stringCount ?? step.turns) + (plan?.ghosts ?? 0), chooseStringLook);
    const plaqueStatus = plaqueState(step, state);
    const look = (id: string): PlaqueLook => {
      const isInUsed = () => includes(plaqueStatus.used, id);
      const isInOn = () => includes(plaqueStatus.on, id);
      const isHoveredPlaque = () => state.hover?.plaque === id;
      return match(id)
        .when(isInUsed, whenInUsed)
        .when(isInOn, whenInOn)
        .when(isHoveredPlaque, whenHovered)
        .otherwise(otherwisePlain);
    };
    setLooks(looks, look);
  };
  return { synchronize };
}
