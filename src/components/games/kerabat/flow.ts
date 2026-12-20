import { filter, join, map, some } from "lodash-es";
import { floatText } from "../engine";
import { activeOf, chainOf, clashesOf, kinLinks, strikeSettles } from "./relation";
import { homeOf, issuesOf } from "./rules";
import { relationNow } from "./state";
import { nextNews } from "./hud-items";
import { explainIssue, fill, lineOf } from "./text";
import type { Testimony } from "./types";
import type { Indexed } from "./relation";
import { createHouseCheck } from "./house-check";
import type { FlowDependencies } from "./flow-dependencies";

export function createFlow({
  stage,
  tween,
  specification,
  labels,
  scene,
  state,
  out,
  reasons,
  refresh,
  alive,
}: FlowDependencies) {
  const ids = specification.villagers;
  const clashes = () => clashesOf(activeOf(specification, state.placed, state.struck));
  const issues = () => issuesOf(ids, state.houses, relationNow(specification, state));
  const idle = () => !state.isBusy && !state.isDone;
  /** Placement count at which the last news arrived (its toast is not talked over at once). */
  const pace = { newsAt: -1 };

  /** Strict levels keep the next villager in hand. */
  const pickNext = () => {
    if (specification.strict && !state.selected && state.gate.length) state.selected = { figure: state.gate[0] };
  };

  const taut = () => {
    const isTautTestimony = ({ testimony }: Indexed) => {
      const [first, second] = [homeOf(state.houses, testimony.first), homeOf(state.houses, testimony.second)];
      return testimony.kin && first >= 0 && second >= 0 && first !== second;
    };
    return some(activeOf(specification, state.placed, state.struck), isTautTestimony);
  };

  /** After every move: teach the taut rope once, and end a village that can no longer be put right. */
  const changed = () => {
    pickNext();
    refresh();
    if (state.isDone) return;
    if (!state.told.has("taut") && taut() && !clashes().length) {
      state.told.add("taut");
      const wait = pace.newsAt === state.placed ? 2.3 : 0;
      const teachTautRope = () => alive() && !state.isDone && out.toast(labels.toastTaut, "info");
      void tween.wait(wait).then(teachTautRope);
    }
    const isStuck =
      !specification.strict &&
      state.phase === "place" &&
      state.labor <= 0 &&
      !state.gate.length &&
      !state.pending.length;
    const list = isStuck && nextNews(specification, state) === null && !clashes().length ? issues() : [];
    if (list.length) out.lose(fill(labels.loseStuck, { why: explainIssue(labels, reasons, list[0]) }), 1.1);
  };
  const { warnClash, check } = createHouseCheck({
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
  });

  /** A villager left the gate: news held back for this many housings arrives; a finished festival is won. */
  const housed = () => {
    const isFreshTestimony = ({ after }: Testimony) => (after ?? 0) === state.placed && state.placed > 0;
    const fresh = filter(specification.testimonies ?? [], isFreshTestimony);
    if (fresh.length) {
      pace.newsAt = state.placed;
      const createLine = (testimony: Testimony) => lineOf(labels, testimony);
      out.toast(fill(labels.toastNews, { lines: join(map(fresh, createLine), labels.listJoin) }), "info");
      floatText(stage, scene.messenger.group.position.clone().setY(1.9), labels.floatNews, stage.palette.gold);
      if (clashes().length) void tween.wait(2.3).then(warnClash);
    }
    if (specification.strict && !state.gate.length && !state.pending.length) out.win();
  };

  /** Strike a testimony as a lie: right when it settles every contradiction. */
  const strike = (index: number) => {
    const testimony = specification.testimonies?.[index];
    if (!idle() || !testimony || state.phase !== "place") return;
    if (state.struck.includes(index))
      return out.toast(fill(labels.noteStruck, { line: lineOf(labels, testimony) }), "info");
    if (!clashes().length) return out.toast(labels.strikeNone, "info");
    if (strikeSettles(specification, state.placed, state.struck, index)) {
      state.struck = [...state.struck, index];
      out.toast(fill(labels.strikeRight, { line: lineOf(labels, testimony) }), "good");
      out.cheer(scene.board.group.position.clone().setY(scene.board.top), stage.palette.soga);
      return changed();
    }
    const after = activeOf(specification, state.placed, [...state.struck, index]);
    const left = clashesOf(after)[0];
    const chain = join(chainOf(kinLinks(after), left.testimony.first, left.testimony.second) ?? [], labels.chainJoin);
    out.penalize(
      fill(labels.strikeWrong, {
        line: lineOf(labels, testimony),
        a: left.testimony.first,
        b: left.testimony.second,
        chain,
      })
    );
  };

  /** Order as many roofs as there are classes: |A/R|. */
  const declare = (declaredCount: number) => {
    if (!idle() || state.phase !== "declare") return;
    const classCount = relationNow(specification, state).classes.length;
    if (declaredCount !== classCount)
      return out.penalize(
        fill(declaredCount < classCount ? labels.declareLow : labels.declareHigh, { k: declaredCount })
      );
    Object.assign(state, { phase: "place", roofs: declaredCount });
    out.toast(fill(labels.declareRight, { k: declaredCount }), "good");
    out.cheer(scene.carpenter.group.position, stage.palette.gold);
    refresh();
  };

  return { check, strike, declare, housed, changed, clashes };
}

export type Flow = ReturnType<typeof createFlow>;
