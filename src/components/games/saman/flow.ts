import * as THREE from "three";
import { floor } from "lodash-es";
import { match } from "ts-pattern";
import { floatText } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { isMistake, judgeClap, judgeRefuse, verdictText, witnessesOf, type Verdict } from "./judge";
import { type RoundInformation } from "./round";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { fill } from "./text";
import type { Labels, Specification } from "./types";
import type { ToastTone } from "../engine/types";
import { createVerdicts } from "./verdicts";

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

/** Rounds, the beat of the chant, judging on the clap or on Tolak, penalties and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, roundInformation, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const currentRound = () => roundInformation[state.round] ?? roundInformation[0];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, currentRound(), state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const boardTop = () => scene.site.localToWorld(scene.board.group.position.clone().setY(1.9));
  const { openRound, mistake, finish } = createVerdicts({
    state,
    synchronize,
    tween,
    alive,
    emit,
    roundInformation,
    scene,
    toast,
    labels,
    stage,
    boardTop,
    palette,
    currentRound,
  });

  /** Unfinished work at the end of the bar is late (the bar starts again); mistakes cost semangat. */
  const resolve = (verdict: Verdict, isAtEnd: boolean) => {
    const text = verdictText(currentRound(), labels, state, verdict);
    if (verdict.kind === "ok" || verdict.kind === "refused") return void finish(text);
    if (isMistake(verdict)) return mistake(text, witnessesOf(verdict));
    const whenBarLate = () => {
      Object.assign(state, { late: state.late + 1, beat: 0 });
      toast(fill(labels.late, { why: text }), "bad");
      synchronize();
    };
    const otherwiseExplain = () => toast(text, "info");
    match(isAtEnd && (verdict.kind === "unplaced" || verdict.kind === "calls"))
      .with(true, whenBarLate)
      .otherwise(otherwiseExplain);
  };

  const clap = (isAtEnd: boolean) => {
    if (!idle()) return;
    if (!isAtEnd) scene.board.tepuk.bump();
    resolve(judgeClap(currentRound(), state), isAtEnd);
  };

  const refuse = () => {
    if (!idle()) return;
    scene.board.tolak.bump();
    resolve(judgeRefuse(currentRound(), state), false);
  };

  /** Advances the chant; the formation is judged on the last beat of the bar. */
  const tickBeat = (deltaSeconds: number) => {
    if (!idle()) return;
    const before = floor(state.beat);
    state.beat += (deltaSeconds * specification.beatsPerMinute) / 60;
    if (floor(state.beat) !== before) hud();
    if (state.beat >= currentRound().specification.beats) {
      state.beat = currentRound().specification.beats;
      clap(true);
    }
  };

  /** Where floating text about a mat or dancer rises. */
  const above = (point: THREE.Vector3 | null, y = 1.4) =>
    scene.site.localToWorld((point ?? new THREE.Vector3()).clone().setY(y));

  const floatAt = (text: string, point: THREE.Vector3 | null) => floatText(stage, above(point), text, palette.sage);

  return {
    toast,
    hud,
    synchronize,
    information: currentRound,
    idle,
    openRound,
    mistake,
    clap,
    refuse,
    tickBeat,
    floatAt,
  };
}

export type Flow = ReturnType<typeof createFlow>;
