import { forEach } from "lodash-es";
import { EASE } from "../engine";
import { explainIssue, fill } from "./text";
import type { Indexed } from "./relation";
import type { Issue } from "./rules";
import type { FlowDependencies } from "./flow-dependencies";

export interface HouseCheckContext {
  clashes: () => Indexed[];
  alive: FlowDependencies["alive"];
  state: FlowDependencies["state"];
  out: FlowDependencies["out"];
  labels: FlowDependencies["labels"];
  reasons: FlowDependencies["reasons"];
  scene: FlowDependencies["scene"];
  tween: FlowDependencies["tween"];
  idle: () => boolean;
  specification: FlowDependencies["specification"];
  issues: () => Issue[];
}

export const createHouseCheck = ({
  clashes,
  alive,
  state,
  out,
  labels,
  reasons,
  scene,
  tween,
  idle,
  specification,
  issues,
}: HouseCheckContext) => {
  /** Name the first contradiction (unless it was settled meanwhile). */
  const warnClash = () => {
    const first = clashes()[0];
    if (!alive() || state.isDone || !first) return;
    out.toast(
      fill(labels.toastClash, {
        a: first.testimony.first,
        b: first.testimony.second,
        chain: reasons.kin(first.testimony.first, first.testimony.second),
      }),
      "bad"
    );
  };

  const swing = async () => {
    const { drum } = scene.elder;
    await tween.to(drum.rotation, { z: 0.6 }, 0.12, EASE.outCubic);
    await tween.to(drum.rotation, { z: -0.4 }, 0.16, EASE.inOutCubic);
    await tween.to(drum.rotation, { z: 0 }, 0.14, EASE.outCubic);
  };

  /** The elder's council judges the whole village at once. */
  const check = async () => {
    if (!idle()) return;
    if (state.phase === "declare") return out.toast(labels.declareFirst, "info");
    if (specification.strict) return out.toast(labels.strictNote, "info");
    if (state.gate.length || state.pending.length)
      return out.toast(fill(labels.checkGate, { n: state.gate.length + state.pending.length }), "info");
    if (clashes().length) return out.toast(labels.checkClash, "info");
    state.isBusy = true;
    await swing();
    if (!alive()) return;
    state.isBusy = false;
    const list = issues();
    state.why.clear();
    if (!list.length) {
      out.toast(labels.checkPass, "good");
      return out.win();
    }
    const recordIssueReason = (issue: Issue) => {
      const { first, second, house } = issue;
      const why = explainIssue(labels, reasons, issue);
      const recordFigureReason = (id: string) => (id ? state.why.set(`fig:${id}`, why) : undefined);
      forEach([first, second], recordFigureReason);
      if (house >= 0) state.why.set(`plot:${house}`, why);
    };
    forEach(list, recordIssueReason);
    out.penalize(explainIssue(labels, reasons, list[0]));
  };

  return { warnClash, check };
};
