import { EASE } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { controlsOf, headOf, ribbonOf } from "./content";
import { houseTarget, programOf, roundOf, startOf, tilesOf } from "./current";
import { controlRows } from "./plan-rows";
import type { Scene } from "./scene";
import { measure } from "./sprites";
import { hudItems, sameTarget, type SessionState } from "./state";
import type { Labels, Specification } from "./types";
import type { Target } from "./state";
import type { ToastTone } from "../engine/types";
import { createFlowVerdicts } from "./flow-verdicts";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly alive: () => boolean;
}

/**
 * The level as a row of rounds. The flow owns the lamps, the mistakes and
 * the pieces over par, the HUD (re-sent after every change), the board
 * refresh, the sliding door row, and how a round and the level end; the
 * actions live in edit.ts, run.ts and answer.ts.
 */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, alive } = dependencies;
  const { palette } = stage;
  const { plan } = scene;
  const round = () => roundOf(specification, state);
  const program = () => programOf(specification, state);
  const tiles = () => tilesOf(program(), state.program);
  const startValue = () => startOf(specification, state);

  // Hover notes wait while the last action's feedback is still worth reading (the shell shows one toast at a time).
  const quiet = { until: 0 };
  const toast = (text: string, tone: ToastTone) => {
    quiet.until = Date.now() + (tone === "info" ? 1800 : 2500 + text.length * 25);
    emit({ type: "toast", text, tone });
  };
  const note = (text: string) => Date.now() >= quiet.until && emit({ type: "toast", text, tone: "info" });

  const synchronizeHover = () => {
    scene.doors.hot(state.hover?.door ?? null);
    const isHoveredTarget = ({ tile, slot, start, button, optionIndex, chip }: Target) =>
      sameTarget(state.hover, { tile, slot, start, button, optionIndex, chip });
    scene.board.highlight(isHoveredTarget);
  };
  const synchronize = () => {
    const currentRound = round();
    const cell =
      currentRound.kind === "program"
        ? controlRows(currentRound, labels, plan.textSize, plan.board.innerWidth, measure).slotWidth
        : 0;
    scene.board.showHead(headOf(currentRound, state, labels, plan.shape));
    scene.board.showRibbon(ribbonOf(currentRound, state, labels, plan.ribbon));
    scene.board.showControls(controlsOf(currentRound, state, labels, cell));
    scene.doors.setTarget(houseTarget(specification, state));
    scene.doors.setCalled(new Set(state.called));
    synchronizeHover();
  };
  const changed = () => {
    emit({ type: "hud", items: hudItems(specification, state, labels) });
    synchronize();
  };
  const idle = () => !state.isBusy && !state.isDone;

  /** The door row slides so that `door` stands behind Tingang. */
  const camera = { scroll: state.focus };
  const glide = async (door: number, seconds: number) => {
    const from = camera.scroll;
    scene.body.face(Math.sign(door - from));
    scene.body.walking(door !== from);
    await tween.to(camera, { scroll: door }, seconds, EASE.inOutCubic);
    scene.body.walking(false);
    scene.body.face(0);
    state.focus = door;
  };
  const jump = (door: number) => {
    camera.scroll = door;
    state.focus = door;
  };
  const tick = () => scene.doors.scroll() !== camera.scroll && scene.scrollTo(camera.scroll);
  const { lose, penalize, openRound, finishRound } = createFlowVerdicts({
    state,
    changed,
    alive,
    emit,
    tween,
    stage,
    scene,
    labels,
    palette,
    toast,
    specification,
    jump,
  });

  /** The betang was rebuilt for a new canvas shape: the round in play comes back as it was. */
  const resume = () => {
    jump(state.focus);
    changed();
  };

  return {
    stage,
    tween,
    specification,
    labels,
    scene,
    state,
    alive,
    round,
    program,
    tiles,
    startValue,
    toast,
    note,
    changed,
    synchronizeHover,
    idle,
    glide,
    jump,
    tick,
    lose,
    penalize,
    openRound,
    resume,
    finishRound,
  };
}

export type Flow = ReturnType<typeof createFlow>;
