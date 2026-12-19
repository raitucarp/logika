import * as THREE from "three";
import { floor } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { isMistake, judgeClap, judgeRefuse, verdictText, witnessesOf, type Verdict } from "./judge";
import { canBeDone, formationIn, seatingFor, type RoundInfo } from "./round";
import { fewestMoves, starsFor } from "./rules";
import type { Scene } from "./scene";
import { hudItems, type SessionState } from "./state";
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

/** Rounds, the beat of the chant, judging on the clap or on Tolak, penalties and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, infos, emit, refresh, alive } = deps;
  const { palette } = stage;
  const info = () => infos[state.round] ?? infos[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, info(), state, labels) });
  const sync = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const boardTop = () => scene.site.localToWorld(scene.board.group.position.clone().setY(1.9));

  const lose = async (reason: string, wait = 1.2) => {
    if (state.isDone) return;
    state.isDone = true;
    sync();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  const openRound = (index: number) => {
    const info = infos[index];
    const seating = seatingFor(info.spec, state);
    const par = canBeDone(info, seating) ? fewestMoves(info.moves, formationIn(info, seating)) : 0;
    Object.assign(state, { round: index, ...seating, par, marks: [], answered: 0, selected: null, hover: null, moves: 0, beat: 0, flash: null, isBusy: false });
    scene.setRound(info);
    sync();
    toast(introText(info, labels), "info");
  };

  /** A mistake costs one semangat and starts the bar again; the witnesses light up. */
  const mistake = (why: string, mats: string[] = []) => {
    Object.assign(state, { mistakes: state.mistakes + 1, spirit: Math.max(0, state.spirit - 1), beat: 0, selected: null, flash: { mats, tone: "bad" } });
    shake(stage, 0.1, 0.3);
    floatText(stage, boardTop(), labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.spirit <= 0) void lose(fill(labels.loseSpirit, { why }), 1.6);
  };

  const win = () => {
    state.isDone = true;
    sync();
    emit({
      type: "win",
      stars: starsFor(state.extra, state.late, state.mistakes),
      note: fill(labels.winNote, { extra: state.extra, late: state.late, mistakes: state.mistakes }),
    });
  };

  /** The round is done: celebrate, then the next round comes or the level is won. */
  const finish = async (text: string) => {
    const round = info();
    Object.assign(state, { isBusy: true, selected: null, extra: state.extra + Math.max(0, state.moves - state.par), flash: { mats: round.spec.mats, tone: "good" } });
    burst(stage, boardTop(), palette.gold, 26);
    floatText(stage, boardTop(), labels.floatDone, palette.sage);
    toast(text, "good");
    sync();
    const hasMore = state.round + 1 < infos.length;
    await tween.wait(hasMore ? 1.6 : 0.9);
    if (!alive() || state.isDone) return;
    if (hasMore) return openRound(state.round + 1);
    win();
  };

  /** Unfinished work at the end of the bar is late (the bar starts again); mistakes cost semangat. */
  const resolve = (verdict: Verdict, isAtEnd: boolean) => {
    const text = verdictText(info(), labels, state, verdict);
    if (verdict.kind === "ok" || verdict.kind === "refused") return void finish(text);
    if (isMistake(verdict)) return mistake(text, witnessesOf(verdict));
    match(isAtEnd && (verdict.kind === "unplaced" || verdict.kind === "calls"))
      .with(true, () => {
        Object.assign(state, { late: state.late + 1, beat: 0 });
        toast(fill(labels.late, { why: text }), "bad");
        sync();
      })
      .otherwise(() => toast(text, "info"));
  };

  const clap = (isAtEnd: boolean) => {
    if (!idle()) return;
    if (!isAtEnd) scene.board.tepuk.bump();
    resolve(judgeClap(info(), state), isAtEnd);
  };

  const refuse = () => {
    if (!idle()) return;
    scene.board.tolak.bump();
    resolve(judgeRefuse(info(), state), false);
  };

  /** Advances the chant; the formation is judged on the last beat of the bar. */
  const tickBeat = (deltaSeconds: number) => {
    if (!idle()) return;
    const before = floor(state.beat);
    state.beat += (deltaSeconds * spec.bpm) / 60;
    if (floor(state.beat) !== before) hud();
    if (state.beat >= info().spec.beats) {
      state.beat = info().spec.beats;
      clap(true);
    }
  };

  /** Where floating text about a mat or dancer rises. */
  const above = (point: THREE.Vector3 | null, y = 1.4) => scene.site.localToWorld((point ?? new THREE.Vector3()).clone().setY(y));

  const floatAt = (text: string, point: THREE.Vector3 | null) => floatText(stage, above(point), text, palette.sage);

  return { toast, hud, sync, info, idle, openRound, mistake, clap, refuse, tickBeat, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
