import * as THREE from "three";
import { ceil } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { canBeDone, dictionaryFor, type RoundInformation } from "./round";
import { parent, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type Flash, type SessionState } from "./state";
import { fill, introText } from "./text";
import type { Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly roundInformation: RoundInformation[];
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

type Count = "wasted" | "mistakes" | "late";

/** Letters one after another, the tide, the ink that mistakes spill, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, roundInformation, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const currentRound = () => roundInformation[state.round] ?? roundInformation[0];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const deskTop = () => scene.site.localToWorld(scene.desk.group.position.clone().setY(1.9));

  const lose = async (reason: string, wait = 1.4) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  const openRound = (index: number) => {
    const openedRound = roundInformation[index];
    const dictionary = dictionaryFor(openedRound.specification, state.dictionary);
    const fewest = canBeDone(openedRound, dictionary) ? parent(openedRound.table, openedRound.demand, dictionary) : 0;
    Object.assign(state, {
      round: index,
      dictionary,
      before: { ...dictionary },
      targetEntries: fewest,
      entries: 0,
      selected: null,
      hover: null,
      flash: null,
      isBusy: false,
      tide: specification.tide ?? null,
    });
    scene.setRound(openedRound);
    synchronize();
    toast(introText(openedRound, labels), "info");
  };

  /** A drop of ink is spilled: a failed test, a wrong verdict or a missed tide. */
  const spill = (why: string, flash: Flash | null, count: Count) => {
    Object.assign(state, { [count]: state[count] + 1, ink: Math.max(0, state.ink - 1), selected: null, flash });
    shake(stage, 0.1, 0.3);
    floatText(stage, deskTop(), labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.ink <= 0) void lose(fill(labels.loseInk, { why }), 1.8);
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    emit({
      type: "win",
      stars: starsFor(state.extra, state.wasted, state.mistakes, state.late),
      note: fill(labels.winNote, {
        extra: state.extra,
        wasted: state.wasted,
        mistakes: state.mistakes,
        late: state.late,
      }),
    });
  };

  /** The letter is done: celebrate, keep its dictionary, then the next letter comes or the level is won. */
  const finish = async (text: string, flash: Flash) => {
    Object.assign(state, {
      isBusy: true,
      selected: null,
      passed: { ...state.dictionary },
      extra: state.extra + Math.max(0, state.entries - state.targetEntries),
      flash,
    });
    burst(stage, deskTop(), palette.gold, 26);
    floatText(stage, deskTop(), labels.floatDone, palette.sage);
    toast(text, "good");
    synchronize();
    const hasMore = state.round + 1 < roundInformation.length;
    await tween.wait(hasMore ? 2.2 : 1.2);
    if (!alive() || state.isDone) return;
    if (hasMore) return openRound(state.round + 1);
    win();
  };

  /** The tide turns on letters in a hurry: when it runs out a drop is spilled and the tide comes round again. */
  const tickTide = (deltaSeconds: number) => {
    if (state.tide === null || !specification.tide) return scene.desk.setTide(null);
    if (!idle()) return;
    const before = ceil(state.tide);
    state.tide = Math.max(0, state.tide - deltaSeconds);
    scene.desk.setTide(state.tide / specification.tide);
    if (ceil(state.tide) !== before) hud();
    if (state.tide > 0) return;
    state.tide = specification.tide;
    spill(labels.late, null, "late");
  };

  /** Where floating text about a piece rises (site frame → world). */
  const floatAt = (text: string, point: THREE.Vector3 | null) =>
    floatText(stage, scene.site.localToWorld((point ?? new THREE.Vector3()).clone().setY(1.3)), text, palette.sage);

  return {
    toast,
    hud,
    synchronize,
    information: currentRound,
    idle,
    openRound,
    spill,
    finish,
    lose,
    tickTide,
    floatAt,
  };
}

export type Flow = ReturnType<typeof createFlow>;
