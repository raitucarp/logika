import * as THREE from "three";
import { shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { starsFor } from "./rules";
import { type RoundInformation } from "./round";
import type { Scene } from "./scene";
import { hudItems, phaseFor, type SessionState } from "./state";
import { fill } from "./text-fill";
import { kindName } from "./slip-text";
import type { Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";
import { createTerraceWork } from "./terrace-work";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly information: RoundInformation[];
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Rounds, the ledger (burning and carving diagonal slips), the gong, penalties and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const {
    stage,
    tween,
    specification,
    labels,
    scene,
    state,
    information: roundInformation,
    emit,
    refresh,
    alive,
  } = dependencies;
  const { palette } = stage;
  const currentRound = () => roundInformation[state.round] ?? roundInformation[0];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, currentRound(), state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const at = (node: THREE.Object3D, y: number) => node.getWorldPosition(new THREE.Vector3()).setY(y);

  const lose = async (reason: string, wait = 0.8) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, held: null });
    synchronize();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake costs one blessing; the level is lost when they run out. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, blessings: state.blessings - 1, held: null });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    synchronize();
    if (state.blessings <= 0) void lose(fill(labels.loseBlessings, { why }), 1.2);
  };

  const intro = () => {
    const round = currentRound();
    const extra = state.phase === "strip" ? labels.stripIntro : "";
    toast(
      fill(labels.roundIntro, {
        elder: round.specification.elder,
        kind: kindName(labels, round.specification.kind),
        extra,
      }),
      "info"
    );
  };

  const openRound = (index: number) => {
    const openedRound = roundInformation[index];
    Object.assign(state, {
      round: index,
      phase: phaseFor(openedRound),
      placed: {},
      slots: {},
      held: null,
      burned: [],
      added: [],
      hover: null,
      isBusy: false,
    });
    scene.setRound(openedRound);
    scene.dropIn();
    synchronize();
    intro();
  };

  /** The round is settled: the next elder comes, or the level is won. */
  const settle = async () => {
    state.isBusy = true;
    state.phase = "settled";
    synchronize();
    const hasMore = state.round + 1 < roundInformation.length;
    await tween.wait(hasMore ? 1.5 : 0.7);
    if (!alive() || state.isDone) return;
    if (hasMore) return openRound(state.round + 1);
    state.isDone = true;
    const stars = starsFor(state.mistakes, state.low === state.built);
    emit({
      type: "win",
      stars,
      note: fill(labels.winNote, { mistakes: state.mistakes, low: state.low, built: state.built }),
    });
  };
  const { finishBuild, gong, burn, carve } = createTerraceWork({
    currentRound,
    state,
    stage,
    at,
    palette,
    scene,
    labels,
    toast,
    settle,
    synchronize,
    penalize,
  });

  return {
    toast,
    hud,
    synchronize,
    information: currentRound,
    lose,
    penalize,
    intro,
    openRound,
    finishBuild,
    gong,
    burn,
    carve,
  };
}

export type Flow = ReturnType<typeof createFlow>;
