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
function plaqueState(step: Step, st: SessionState): { on: string[]; used: string[] } {
  return match(step)
    .with({ kind: "digits" }, () => ({ on: st.cand === null ? [] : [`d${st.cand}`], used: [] }))
    .with({ kind: "pair" }, () => ({
      on: [st.left ? `L:${st.left}` : "", st.right ? `R:${st.right}` : ""],
      used: st.settled.flatMap((id) => [`L:${id}`, `R:${id}`]),
    }))
    .with({ kind: "mix" }, () => ({ on: st.picks.map((id) => `S:${id}`), used: [] }))
    .with({ kind: "order" }, () => ({ on: [], used: st.settled.map((id) => `S:${id}`) }))
    .otherwise(() => ({ on: [], used: [] }));
}

export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const sync = (st: SessionState) => {
    const step = spec.steps[st.step] ?? spec.steps[0];
    const pic = pictureOf(labels, step, st);
    scene.apply(pic);
    const plan = scene.layer.plan;
    const looks = times((plan?.W ?? step.turns) + (plan?.ghosts ?? 0), (n): StringLook => {
      if (n >= step.turns) return "ghost";
      if (includes(pic.lit, n)) return pic.litTone === "bad" ? "bad" : "good";
      if (st.hover?.turn === n) return "hover";
      return n < pic.heard ? "heard" : "waiting";
    });
    const ps = plaqueState(step, st);
    const look = (id: string): PlaqueLook =>
      includes(ps.used, id) ? "used" : includes(ps.on, id) ? "on" : st.hover?.plaque === id ? "hot" : "plain";
    scene.setLooks(looks, look);
  };
  return { sync };
}
