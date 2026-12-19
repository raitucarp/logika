import * as THREE from "three";
import { ceil } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { canBeDone, dictFor, type RoundInfo } from "./round";
import { par, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type Flash, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly infos: RoundInfo[];
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Letters one after another, the tide, the ink that mistakes spill, and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, infos, emit, refresh, alive } = deps;
  const { palette } = stage;
  const info = () => infos[state.round] ?? infos[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const sync = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const deskTop = () => scene.site.localToWorld(scene.desk.group.position.clone().setY(1.9));

  const lose = async (reason: string, wait = 1.4) => {
    if (state.isDone) return;
    state.isDone = true;
    sync();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  const openRound = (index: number) => {
    const info = infos[index];
    const dict = dictFor(info.spec, state.dict);
    const fewest = canBeDone(info, dict) ? par(info.table, info.demand, dict) : 0;
    Object.assign(state, { round: index, dict, before: { ...dict }, par: fewest, entries: 0, selected: null, hover: null, flash: null, isBusy: false, tide: spec.tide ?? null });
    scene.setRound(info);
    sync();
    toast(introText(info, labels), "info");
  };

  /** A drop of ink is spilled: a failed test, a wrong verdict or a missed tide. */
  const spill = (why: string, flash: Flash | null, count: "wasted" | "mistakes" | "late") => {
    Object.assign(state, { [count]: state[count] + 1, ink: Math.max(0, state.ink - 1), selected: null, flash });
    shake(stage, 0.1, 0.3);
    floatText(stage, deskTop(), labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.ink <= 0) void lose(fill(labels.loseInk, { why }), 1.8);
  };

  const win = () => {
    state.isDone = true;
    sync();
    emit({
      type: "win",
      stars: starsFor(state.extra, state.wasted, state.mistakes, state.late),
      note: fill(labels.winNote, { extra: state.extra, wasted: state.wasted, mistakes: state.mistakes, late: state.late }),
    });
  };

  /** The letter is done: celebrate, keep its dictionary, then the next letter comes or the level is won. */
  const finish = async (text: string, flash: Flash) => {
    Object.assign(state, { isBusy: true, selected: null, passed: { ...state.dict }, extra: state.extra + Math.max(0, state.entries - state.par), flash });
    burst(stage, deskTop(), palette.gold, 26);
    floatText(stage, deskTop(), labels.floatDone, palette.sage);
    toast(text, "good");
    sync();
    const hasMore = state.round + 1 < infos.length;
    await tween.wait(hasMore ? 2.2 : 1.2);
    if (!alive() || state.isDone) return;
    if (hasMore) return openRound(state.round + 1);
    win();
  };

  /** The tide turns on letters in a hurry: when it runs out a drop is spilled and the tide comes round again. */
  const tickTide = (deltaSeconds: number) => {
    if (state.tide === null || !spec.tide) return scene.desk.setTide(null);
    if (!idle()) return;
    const before = ceil(state.tide);
    state.tide = Math.max(0, state.tide - deltaSeconds);
    scene.desk.setTide(state.tide / spec.tide);
    if (ceil(state.tide) !== before) hud();
    if (state.tide > 0) return;
    state.tide = spec.tide;
    spill(labels.late, null, "late");
  };

  /** Where floating text about a piece rises (site frame → world). */
  const floatAt = (text: string, point: THREE.Vector3 | null) => floatText(stage, scene.site.localToWorld((point ?? new THREE.Vector3()).clone().setY(1.3)), text, palette.sage);

  return { toast, hud, sync, info, idle, openRound, spill, finish, lose, tickTide, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
