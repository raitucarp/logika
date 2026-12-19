import * as THREE from "three";
import { filter, find, fromPairs, map, times, without } from "lodash-es";
import { P, match } from "ts-pattern";
import { burst, floatText, shake, EASE } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { CROWN_Y, type Status } from "./cabinet";
import { removed, starsFor } from "./edits";
import { cabinetById, consistentSelf, evaluate, liveContents, paradoxical } from "./rules";
import type { SceneHandles } from "./scene";
import { hudItems, type SessionState } from "./state";
import { branchText, explainResult, fill, setText, varsFor } from "./text";
import type { Labels, Spec } from "./types";

interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: SceneHandles;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Lighting the lamp (checking every rule) and declaring a cabinet impossible. */
export function createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive }: FlowDeps) {
  const { palette } = stage;
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const crown = (id: string, lift = 0.3) => {
    const home: THREE.Vector3 | undefined = scene.cabinets.get(id)?.group.userData.home;
    return (home?.clone() ?? new THREE.Vector3()).setY((home?.y ?? 0) + CROWN_Y + lift);
  };

  /** A mistake costs one measure of lamp oil; the level is lost when it runs out. */
  const penalize = async (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, checksLeft: state.checksLeft - 1 });
    shake(stage, 0.1, 0.35);
    toast(why, "bad");
    hud();
    refresh();
    if (state.checksLeft > 0) return;
    state.isDone = true;
    await tween.wait(1.6);
    if (alive()) emit({ type: "lose", reason: fill(labels.loseReason, { why }) });
  };

  /** Russell's loop made visible: the mirror ring flips on and off, each flip contradicting the last. */
  const flicker = async (id: string) => {
    const ring = scene.cabinets.get(id)?.ring;
    const c = varsFor(spec, id).c;
    await times(4).reduce(async (previous, index) => {
      await previous;
      if (!alive() || !ring) return;
      ring.visible = index % 2 === 0;
      floatText(stage, crown(id, 0.9), fill(index % 2 === 0 ? labels.floatParadoxIn : labels.floatParadoxOut, { c }), palette.soga);
      await tween.wait(0.55);
    }, Promise.resolve());
    refresh();
  };

  const win = async () => {
    scene.cabinets.forEach((_, id) => burst(stage, crown(id), palette.gold, 16));
    state.isDone = true;
    await tween.wait(1.3);
    if (!alive()) return;
    const stars = starsFor(state.mistakes, state.moves, spec.parMoves);
    const note = fill(state.checksUsed === 1 ? labels.winNoteFirst : labels.winNote, { checks: state.checksUsed, moves: state.moves });
    emit({ type: "win", stars, note });
  };

  const check = async () => {
    if (state.isBusy || state.isDone) return;
    Object.assign(state, { isBusy: true, selected: null, checksUsed: state.checksUsed + 1 });
    hud();
    refresh();
    await tween.to(scene.lamp.glow, { boost: 0.9 }, 0.25);
    await tween.to(scene.lamp.glow, { boost: 0 }, 0.35);
    if (!alive()) return;
    const gameEvent = evaluate(spec, state.world);
    const bad = filter(gameEvent.results, ({ isOk }) => !isOk);
    Object.assign(state, {
      status: fromPairs(map(gameEvent.results, ({ id, isOk }): [string, Status] => [id, isOk ? "ok" : "bad"])),
      reasons: fromPairs(map(bad, (cabinetResult) => [cabinetResult.id, explainResult(spec, state.world, labels, cabinetResult)])),
      lastFixed: `${gameEvent.fixed}/${gameEvent.total}`,
    });
    hud();
    refresh();
    gameEvent.results.forEach(({ isOk, id }) => (isOk ? burst(stage, crown(id), palette.sage, 10) : floatText(stage, crown(id, 0.6), labels.badMark, palette.soga)));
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
    Object.assign(state, { world: removed(state.world, id), fading: [...state.fading, id], selected: null, moves: state.moves + 1, isBusy: true });
    Object.assign(state, { status: {}, reasons: {}, lastFixed: null });
    toast(fill(labels.toastDeclared, varsFor(spec, id)), "good");
    hud();
    refresh();
    burst(stage, crown(id, -0.5), palette.paper, 26);
    burst(stage, crown(id), palette.soga, 14);
    floatText(stage, crown(id, 0.8), fill(labels.goneMark, varsFor(spec, id)), palette.soga);
    if (group) await tween.to(group.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.6, EASE.inOutCubic);
    if (!alive()) return;
    Object.assign(state, { fading: without(state.fading, id), isBusy: false });
    refresh();
  };

  const declare = (id: string) => {
    if (state.isBusy || state.isDone) return;
    const cab = cabinetById(spec, id);
    const vars = { ...varsFor(spec, id), set: setText(spec, liveContents(state.world, id), labels) };
    return match({ isRuled: !!cab?.rule, isParadox: paradoxical(spec, state.world, id), rescue: !!cab?.rescue })
      .with({ isRuled: false }, () => penalize(fill(labels.toastDeclarePlain, vars)))
      .with({ isParadox: true, rescue: true }, () => toast(fill(labels.toastRescue, vars), "info"))
      .with({ isParadox: true }, () => vanish(id))
      .with({ isParadox: P.boolean }, () =>
        penalize(fill(labels.toastDeclareWrong, { ...vars, branch: branchText(spec, id, consistentSelf(spec, state.world, id), labels) }))
      )
      .exhaustive();
  };

  return { check, declare };
}
