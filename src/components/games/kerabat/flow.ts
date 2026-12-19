import { filter, forEach, join, map, some } from "lodash-es";
import { EASE, floatText } from "../engine";
import type { IsoStage, Tweener } from "../engine";
import type { Outcome } from "./outcome";
import { activeOf, chainOf, clashesOf, kinLinks, strikeSettles } from "./relation";
import { homeOf, issuesOf } from "./rules";
import type { Scene } from "./scene";
import { nextNews, relationNow, type SessionState } from "./state";
import { explainIssue, fill, lineOf, type Reasons } from "./text";
import type { Labels, Spec } from "./types";

/** The council, struck lies, counted classes, arriving news, and villages that can no longer be put right. */

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly out: Outcome;
  readonly reasons: Reasons;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

export function createFlow({ stage, tween, spec, labels, scene, state, out, reasons, refresh, alive }: FlowDeps) {
  const ids = spec.villagers;
  const clashes = () => clashesOf(activeOf(spec, state.placed, state.struck));
  const issues = () => issuesOf(ids, state.houses, relationNow(spec, state));
  const idle = () => !state.isBusy && !state.isDone;
  /** Placement count at which the last news arrived (its toast is not talked over at once). */
  const pace = { newsAt: -1 };

  /** Strict levels keep the next villager in hand. */
  const pickNext = () => {
    if (spec.strict && !state.sel && state.gate.length) state.sel = { fig: state.gate[0] };
  };

  const taut = () =>
    some(activeOf(spec, state.placed, state.struck), ({ t }) => {
      const [a, b] = [homeOf(state.houses, t.a), homeOf(state.houses, t.b)];
      return t.kin && a >= 0 && b >= 0 && a !== b;
    });

  /** After every move: teach the taut rope once, and end a village that can no longer be put right. */
  const changed = () => {
    pickNext();
    refresh();
    if (state.isDone) return;
    if (!state.told.has("taut") && taut() && !clashes().length) {
      state.told.add("taut");
      const wait = pace.newsAt === state.placed ? 2.3 : 0;
      void tween.wait(wait).then(() => alive() && !state.isDone && out.toast(labels.toastTaut, "info"));
    }
    const isStuck = !spec.strict && state.phase === "place" && state.labor <= 0 && !state.gate.length && !state.pending.length;
    const list = isStuck && nextNews(spec, state) === null && !clashes().length ? issues() : [];
    if (list.length) out.lose(fill(labels.loseStuck, { why: explainIssue(labels, reasons, list[0]) }), 1.1);
  };

  /** Name the first contradiction (unless it was settled meanwhile). */
  const warnClash = () => {
    const first = clashes()[0];
    if (!alive() || state.isDone || !first) return;
    out.toast(fill(labels.toastClash, { a: first.t.a, b: first.t.b, chain: reasons.kin(first.t.a, first.t.b) }), "bad");
  };

  /** A villager left the gate: news held back for this many housings arrives; a finished festival is won. */
  const housed = () => {
    const fresh = filter(spec.testimonies ?? [], ({ after }) => (after ?? 0) === state.placed && state.placed > 0);
    if (fresh.length) {
      pace.newsAt = state.placed;
      out.toast(fill(labels.toastNews, { lines: join(map(fresh, (testimony) => lineOf(labels, testimony)), labels.listJoin) }), "info");
      floatText(stage, scene.messenger.group.position.clone().setY(1.9), labels.floatNews, stage.palette.gold);
      if (clashes().length) void tween.wait(2.3).then(warnClash);
    }
    if (spec.strict && !state.gate.length && !state.pending.length) out.win();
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
    if (spec.strict) return out.toast(labels.strictNote, "info");
    if (state.gate.length || state.pending.length) return out.toast(fill(labels.checkGate, { n: state.gate.length + state.pending.length }), "info");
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
    forEach(list, (issue) => {
      const { a, b, house } = issue;
      const why = explainIssue(labels, reasons, issue);
      forEach([a, b], (id) => (id ? state.why.set(`fig:${id}`, why) : undefined));
      if (house >= 0) state.why.set(`plot:${house}`, why);
    });
    out.penalize(explainIssue(labels, reasons, list[0]));
  };

  /** Strike a testimony as a lie: right when it settles every contradiction. */
  const strike = (index: number) => {
    const testimony = spec.testimonies?.[index];
    if (!idle() || !testimony || state.phase !== "place") return;
    if (state.struck.includes(index)) return out.toast(fill(labels.noteStruck, { line: lineOf(labels, testimony) }), "info");
    if (!clashes().length) return out.toast(labels.strikeNone, "info");
    if (strikeSettles(spec, state.placed, state.struck, index)) {
      state.struck = [...state.struck, index];
      out.toast(fill(labels.strikeRight, { line: lineOf(labels, testimony) }), "good");
      out.cheer(scene.board.group.position.clone().setY(scene.board.top), stage.palette.soga);
      return changed();
    }
    const after = activeOf(spec, state.placed, [...state.struck, index]);
    const left = clashesOf(after)[0];
    const chain = join(chainOf(kinLinks(after), left.t.a, left.t.b) ?? [], labels.chainJoin);
    out.penalize(fill(labels.strikeWrong, { line: lineOf(labels, testimony), a: left.t.a, b: left.t.b, chain }));
  };

  /** Order as many roofs as there are classes: |A/R|. */
  const declare = (k: number) => {
    if (!idle() || state.phase !== "declare") return;
    const n = relationNow(spec, state).classes.length;
    if (k !== n) return out.penalize(fill(k < n ? labels.declareLow : labels.declareHigh, { k }));
    Object.assign(state, { phase: "place", roofs: k });
    out.toast(fill(labels.declareRight, { k }), "good");
    out.cheer(scene.carpenter.group.position, stage.palette.gold);
    refresh();
  };

  return { check, strike, declare, housed, changed, clashes };
}

export type Flow = ReturnType<typeof createFlow>;
