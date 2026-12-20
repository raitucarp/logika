import { filter, find, fromPairs, map, without } from "lodash-es";
import { P, match } from "ts-pattern";
import { burst, floatText, EASE } from "../engine";
import { type Status } from "./cabinet";
import { removed } from "./edits";
import { consistentSelf, evaluate, paradoxical } from "./rules";
import { cabinetById, liveContents } from "./hall-world";
import { hudItems } from "./state";
import { branchText, explainResult, fill, setText, variablesFor } from "./text";
import type { CabinetResult } from "./rules-types";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./check-outcomes";
import { createCheckOutcomes } from "./check-outcomes";

const isNotOk = ({ isOk }: CabinetResult) => !isOk;
const createStatusEntry = ({ id, isOk }: CabinetResult): [string, Status] => [id, isOk ? "ok" : "bad"];

/** Lighting the lamp (checking every rule) and declaring a cabinet impossible. */
export function createFlow({
  stage,
  tween,
  specification,
  labels,
  scene,
  state,
  emit,
  refresh,
  alive,
}: FlowDependencies) {
  const { palette } = stage;
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const { crown, penalize, flicker, win } = createCheckOutcomes({
    scene,
    state,
    stage,
    toast,
    hud,
    refresh,
    tween,
    alive,
    emit,
    labels,
    specification,
    palette,
  });

  const check = async () => {
    if (state.isBusy || state.isDone) return;
    Object.assign(state, { isBusy: true, selected: null, checksUsed: state.checksUsed + 1 });
    hud();
    refresh();
    await tween.to(scene.lamp.glow, { boost: 0.9 }, 0.25);
    await tween.to(scene.lamp.glow, { boost: 0 }, 0.35);
    if (!alive()) return;
    const gameEvent = evaluate(specification, state.world);
    const bad = filter(gameEvent.results, isNotOk);
    const createReason = (cabinetResult: CabinetResult): [string, string] => [
      cabinetResult.id,
      explainResult(specification, state.world, labels, cabinetResult),
    ];
    Object.assign(state, {
      status: fromPairs(map(gameEvent.results, createStatusEntry)),
      reasons: fromPairs(map(bad, createReason)),
      lastFixed: `${gameEvent.fixed}/${gameEvent.total}`,
    });
    hud();
    refresh();
    const showResultMark = ({ isOk, id }: CabinetResult) =>
      isOk ? burst(stage, crown(id), palette.sage, 10) : floatText(stage, crown(id, 0.6), labels.badMark, palette.soga);
    gameEvent.results.forEach(showResultMark);
    if (gameEvent.isWin) return win();
    const paradox = find(bad, "isParadox");
    if (paradox) await flicker(paradox.id);
    if (!alive()) return;
    const first = paradox ?? bad[0];
    await penalize(first ? (state.reasons[first.id] ?? "") : "");
    state.isBusy = state.isDone;
  };

  const vanish = async (id: string) => {
    const group = scene.cabinets.get(id)?.group;
    Object.assign(state, {
      world: removed(state.world, id),
      fading: [...state.fading, id],
      selected: null,
      moves: state.moves + 1,
      isBusy: true,
    });
    Object.assign(state, { status: {}, reasons: {}, lastFixed: null });
    toast(fill(labels.toastDeclared, variablesFor(specification, id)), "good");
    hud();
    refresh();
    burst(stage, crown(id, -0.5), palette.paper, 26);
    burst(stage, crown(id), palette.soga, 14);
    floatText(stage, crown(id, 0.8), fill(labels.goneMark, variablesFor(specification, id)), palette.soga);
    if (group) await tween.to(group.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.6, EASE.inOutCubic);
    if (!alive()) return;
    Object.assign(state, { fading: without(state.fading, id), isBusy: false });
    refresh();
  };

  const declare = (id: string) => {
    if (state.isBusy || state.isDone) return;
    const cab = cabinetById(specification, id);
    const variables = {
      ...variablesFor(specification, id),
      set: setText(specification, liveContents(state.world, id), labels),
    };
    const whenNotRuled = () => penalize(fill(labels.toastDeclarePlain, variables));
    const whenParadoxAndRescue = () => toast(fill(labels.toastRescue, variables), "info");
    const whenParadox = () => vanish(id);
    const whenWithIsParadox = () =>
      penalize(
        fill(labels.toastDeclareWrong, {
          ...variables,
          branch: branchText(specification, id, consistentSelf(specification, state.world, id), labels),
        })
      );
    return match({
      isRuled: !!cab?.rule,
      isParadox: paradoxical(specification, state.world, id),
      rescue: !!cab?.rescue,
    })
      .with({ isRuled: false }, whenNotRuled)
      .with({ isParadox: true, rescue: true }, whenParadoxAndRescue)
      .with({ isParadox: true }, whenParadox)
      .with({ isParadox: P.boolean }, whenWithIsParadox)
      .exhaustive();
  };

  return { check, declare };
}
