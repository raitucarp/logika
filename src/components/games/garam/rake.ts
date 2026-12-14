import * as THREE from "three";
import { find, lowerFirst, map, range, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import { ctxOf, goalOf } from "./context";
import type { Flow } from "./flow";
import { endless, laneSize, missedPan, samePan } from "./order";
import { routeOf } from "./path";
import { goalMet, headOf, judgeStep, type StepContext, type StepVerdict } from "./rules";
import { hintStep, solvable } from "./solver";
import { fill, laneButton, laneName, panList, panName } from "./text";
import type { Lanes, Pan, RakeRound } from "./types";

/**
 * Raking: a step to the next pan (it gets the next tally number), an undo,
 * a hint, choosing how the field is cut into lanes, and Mas Hasan's
 * endless row, which walks off the visible edge and never comes back.
 * Breaking a lane or Nurul's pencilled numbers on purpose is a mistake;
 * the same pan crossed while dragging is only skipped.
 */
export function createRake(f: Flow) {
  const { spec, labels, scene, state, toast, changed } = f;
  const offset = spec.offset ?? 0;
  const name = (p: Pan) => panName(spec, labels, p);
  const lane = (c: StepContext, k: number) => laneName(labels, c.lanes, k);
  const rakeRound = (): RakeRound | null => {
    const r = f.round();
    return r.kind === "rake" ? r : null;
  };

  const whyOf = (v: StepVerdict, c: StepContext, t: Pan): string =>
    upperFirst(
      match(v)
        .with({ kind: "raked" }, (x) => fill(labels.raked, { pan: name(t), k: x.number }))
        .with({ kind: "ghost" }, () => fill(labels.ghost, { pan: name(t) }))
        .with({ kind: "jump" }, () => fill(labels.jump, { pan: name(t) }))
        .with({ kind: "lane" }, (x) =>
          endless(c.lanes)
            ? fill(labels.laneEndless, { lane: lane(c, x.lane), pan: name(headOf(c.path)) })
            : fill(labels.lane, { lane: lane(c, x.lane), list: panList(spec, labels, x.left) })
        )
        .with({ kind: "order" }, (x) => fill(labels.order, { lane: lane(c, x.lane), next: lane(c, x.next) }))
        .with({ kind: "clue" }, (x) => fill(labels.clue, { want: x.want, pan: name(x.at), k: x.got }))
        .with({ kind: "promised" }, (x) => fill(labels.promised, { k: x.got, pan: name(x.at) }))
        .otherwise(() => "")
    );

  /** Floating tally numbers along lane 0 of an endless system, running on past the edge. */
  const showEndless = (lanes: Lanes, from: number) => {
    const f0 = scene.plan.frame;
    const at = (j: number) => (lanes === "cols" ? new THREE.Vector3(f0.x(0), 0.5, f0.z(j)) : new THREE.Vector3(f0.x(j), 0.5, f0.z(0)));
    const stop = (lanes === "cols" ? f0.rows : f0.cols) + 4;
    map(range(from, stop + 1), (j, i) =>
      f.tween.wait(i * 0.2).then(() => f.alive() && floatText(f.stage, f.world(at(j)), j < stop ? String(offset + j) : labels.floatTrap, scene.palette.soga))
    );
    return { seconds: (stop - from) * 0.2 + 1.2, far: at(stop).setY(0) };
  };

  const advance = (r: RakeRound, c: StepContext, t: Pan, finished: number | null) => {
    const from = headOf(state.path);
    Object.assign(state, { path: [...state.path, t], hint: null });
    scene.walker.walk(routeOf(scene.plan.frame, from, t).points);
    changed();
    const next = ctxOf(spec, state, r);
    if (!r.trap && goalMet(state.path, r.goal, r.flags)) return f.finishRound(r.done);
    if (finished !== null) toast(upperFirst(fill(labels.laneDone, { lane: lane(c, finished), n: laneSize(c.lanes, finished, 0) })), "good");
    else if (!r.trap && !solvable(next, goalOf(r))) toast(labels.deadEnd, "info");
  };

  /** Mas Hasan's row (or column) walks off the visible edge: Pak Rasyid follows it and never comes back. */
  const walkOff = (r: RakeRound, c: StepContext) => {
    state.busy = true;
    const run = showEndless(c.lanes, state.path.length);
    scene.walker.walk([f.headPoint(), run.far]);
    changed();
    void f.tween.wait(run.seconds).then(() => f.alive() && f.finishRound(r.done, "info"));
  };

  const step = (t: Pan, deliberate: boolean) => {
    const r = rakeRound();
    if (!f.idle() || !r) return;
    if (!state.lanes) return deliberate ? toast(labels.needLanes, "info") : undefined;
    const c = ctxOf(spec, state, r);
    const v = judgeStep(c, t);
    match(v)
      .with({ kind: "ok" }, (x) => advance(r, c, t, x.finished))
      .with({ kind: "back" }, () => undo())
      .with({ kind: "trap" }, () => walkOff(r, c))
      .with({ kind: "raked" }, () => deliberate && !samePan(t, headOf(state.path)) && toast(whyOf(v, c, t), "info"))
      .with({ kind: "ghost" }, { kind: "jump" }, () => deliberate && toast(whyOf(v, c, t), "info"))
      .otherwise(() => deliberate && (r.trap ? toast(whyOf(v, c, t), "info") : f.penalize(whyOf(v, c, t))));
  };

  function undo() {
    if (!f.idle() || !rakeRound()) return;
    if (state.path.length <= Math.max(1, state.base)) return toast(labels.undoFloor, "info");
    const last = headOf(state.path);
    const path = state.path.slice(0, -1);
    Object.assign(state, { path, undos: state.undos + 1, hint: null });
    scene.walker.walk(routeOf(scene.plan.frame, last, headOf(path)).points);
    toast(fill(labels.undone, { pan: name(last), k: offset + path.length }), "info");
    changed();
  }

  const hint = () => {
    const r = rakeRound();
    if (!f.idle() || !r) return;
    if (!state.lanes) {
      const good = find(r.choose ?? [], (l) => !endless(l)) ?? "diagonals";
      state.hints += 1;
      toast(fill(labels.hintChoose, { lanes: lowerFirst(laneButton(labels, good)) }), "info");
      return changed();
    }
    const p = hintStep(ctxOf(spec, state, r), goalOf(r));
    if (!p) return toast(labels.deadEnd, "info");
    Object.assign(state, { hint: p, hints: state.hints + 1 });
    toast(`${fill(labels.hintStep, { pan: name(p) })} ${r.hint}`, "info");
    changed();
  };

  const choose = (l: Lanes) => {
    const r = rakeRound();
    if (!f.idle() || !r || state.lanes) return;
    if (!endless(l)) {
      state.lanes = l;
      toast(fill(labels.chose, { lanes: laneButton(labels, l) }), "good");
      return changed();
    }
    showEndless(l, 0);
    f.penalize(fill(labels.chooseEndless, { lanes: lowerFirst(laneButton(labels, l)), lane: laneName(labels, l, 0), pan: name(missedPan(l)) }));
  };

  return { step, undo, hint, choose, whyOf };
}

export type Rake = ReturnType<typeof createRake>;
