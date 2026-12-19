import { includes, times } from "lodash-es";
import { match } from "ts-pattern";
import type { StringLook } from "./board";
import { pictureOf } from "./picture";
import type { PlaqueLook } from "./plaques";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { Labels, Spec, Step } from "./types";

/** Keeps the workshop in step with the session state: the picture, the strings' looks and the plaques' looks. */

/** Ids of the plaques that are currently chosen (green) or settled (grey). */
function plaqueState(step: Step, state: SessionState): { on: string[]; used: string[] } {
  return match(step)
    .with({ kind: "digits" }, () => ({ on: state.cand === null ? [] : [`d${state.cand}`], used: [] }))
    .with({ kind: "pair" }, () => ({
      on: [state.left ? `L:${state.left}` : "", state.right ? `R:${state.right}` : ""],
      used: state.settled.flatMap((id) => [`L:${id}`, `R:${id}`]),
    }))
    .with({ kind: "mix" }, () => ({ on: state.picks.map((id) => `S:${id}`), used: [] }))
    .with({ kind: "order" }, () => ({ on: [], used: state.settled.map((id) => `S:${id}`) }))
    .otherwise(() => ({ on: [], used: [] }));
}

export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { apply, layer, setLooks } = scene;
  const { steps } = spec;
  const sync = (state: SessionState) => {
    const step = steps[state.step] ?? steps[0];
    const pic = pictureOf(labels, step, state);
    apply(pic);
    const { plan } = layer;
    const looks = times((plan?.W ?? step.turns) + (plan?.ghosts ?? 0), (n): StringLook => {
      if (n >= step.turns) return "ghost";
      if (includes(pic.lit, n)) return pic.litTone === "bad" ? "bad" : "good";
      if (state.hover?.turn === n) return "hover";
      return n < pic.heard ? "heard" : "waiting";
    });
    const ps = plaqueState(step, state);
    const look = (id: string): PlaqueLook =>
      match(id)
        .when(() => includes(ps.used, id), () => "used" as const)
        .when(() => includes(ps.on, id), () => "on" as const)
        .when(() => state.hover?.plaque === id, () => "hot" as const)
        .otherwise(() => "plain" as const);
    setLooks(looks, look);
  };
  return { sync };
}
