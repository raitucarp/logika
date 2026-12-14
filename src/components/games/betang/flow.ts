import * as THREE from "three";
import { burst, EASE, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { controlsOf, headOf, ribbonOf } from "./content";
import { houseTarget, programOf, roundOf, startOf, tilesOf } from "./current";
import { controlRows } from "./plan";
import type { Scene } from "./scene";
import { measure } from "./sprites";
import { hudItems, sameTarget, type SessionState } from "./state";
import { fill } from "./text";
import { starsFor } from "./verdict";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  stage: IsoStage;
  tween: Tweener;
  spec: Spec;
  labels: Labels;
  scene: Scene;
  state: SessionState;
  emit: (e: GameEvent) => void;
  alive: () => boolean;
}

/**
 * The level as a row of rounds. The flow owns the lamps, the mistakes and
 * the pieces over par, the HUD (re-sent after every change), the board
 * refresh, the sliding door row, and how a round and the level end; the
 * actions live in edit.ts, run.ts and answer.ts.
 */
export function createFlow(d: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit } = d;
  const { palette } = stage;
  const { plan } = scene;
  const round = () => roundOf(spec, state);
  const program = () => programOf(spec, state);
  const tiles = () => tilesOf(program(), state.program);
  const startValue = () => startOf(spec, state);

  // Hover notes wait while the last action's feedback is still worth reading (the shell shows one toast at a time).
  const quiet = { until: 0 };
  const toast = (text: string, tone: "good" | "bad" | "info") => {
    quiet.until = Date.now() + (tone === "info" ? 1800 : 2500 + text.length * 25);
    emit({ type: "toast", text, tone });
  };
  const note = (text: string) => Date.now() >= quiet.until && emit({ type: "toast", text, tone: "info" });

  const syncHover = () => {
    scene.doors.hot(state.hover?.door ?? null);
    scene.board.highlight((u) => sameTarget(state.hover, { tile: u.tile as string, slot: u.slot as number, start: u.start as boolean, btn: u.btn as string, opt: u.opt as number, chip: u.chip as number }));
  };
  const sync = () => {
    const r = round();
    const cell = r.kind === "program" ? controlRows(r, labels, plan.t, plan.board.innerW, measure).slotW : 0;
    scene.board.showHead(headOf(r, state, labels, plan.shape));
    scene.board.showRibbon(ribbonOf(r, state, labels, plan.ribbon));
    scene.board.showControls(controlsOf(r, state, labels, cell));
    scene.doors.setTarget(houseTarget(spec, state));
    scene.doors.setCalled(new Set(state.called));
    syncHover();
  };
  const changed = () => {
    emit({ type: "hud", items: hudItems(spec, state, labels) });
    sync();
  };
  const idle = () => !state.busy && !state.done;

  /** The door row slides so that `door` stands behind Tingang. */
  const cam = { scroll: state.focus };
  const glide = async (door: number, seconds: number) => {
    const from = cam.scroll;
    scene.body.face(Math.sign(door - from));
    scene.body.walking(door !== from);
    await tween.to(cam, { scroll: door }, seconds, EASE.inOutCubic);
    scene.body.walking(false);
    scene.body.face(0);
    state.focus = door;
  };
  const jump = (door: number) => {
    cam.scroll = door;
    state.focus = door;
  };
  const tick = () => scene.doors.scroll() !== cam.scroll && scene.scrollTo(cam.scroll);

  const lose = (reason: string) => {
    if (state.done) return;
    Object.assign(state, { done: true, busy: true });
    changed();
    void tween.wait(1.1).then(() => d.alive() && emit({ type: "lose", reason }));
  };

  /** A mistake explained by the concept: one pelita goes out. */
  const penalize = (why: string, at?: THREE.Vector3) => {
    Object.assign(state, { mistakes: state.mistakes + 1, lamps: state.lamps - 1 });
    shake(stage, 0.1, 0.3);
    floatText(stage, at ?? scene.doorWorld(state.focus), labels.floatWrong, palette.soga);
    toast(why, "bad");
    changed();
    if (state.lamps <= 0) lose(fill(labels.loseLamps, { why }));
  };

  const openRound = (i: number) => {
    const r = spec.rounds[i];
    Object.assign(state, { round: i, phase: r.kind === "judge" ? "judge" : "edit", program: [], start: 0, chips: [], tail: "wait", turns: {}, called: [], ask: null, passed: null, repeats: null, fails: 0, busy: false });
    const first = r.kind === "program" ? r.starts[0] : undefined;
    jump(typeof first === "number" ? first : 0);
    toast(fill(labels.roundIntro, { title: r.title, n: i + 1, total: spec.rounds.length }), "info");
    changed();
  };

  /** The betang was rebuilt for a new canvas shape: the round in play comes back as it was. */
  const resume = () => {
    jump(state.focus);
    changed();
  };

  const win = () => {
    state.done = true;
    changed();
    emit({ type: "win", stars: starsFor(state.mistakes, state.over), note: fill(labels.winNote, { mistakes: state.mistakes, over: state.over }) });
  };

  /** The round is done: a word (if any), a pause long enough to read `read`, then the next round or the win. */
  const finishRound = (text: string | null, good = true, read = text) => {
    if (state.done) return;
    state.busy = true;
    if (good) {
      burst(stage, scene.doorWorld(state.focus), palette.gold, 26);
      floatText(stage, scene.doorWorld(state.focus).add(new THREE.Vector3(0, 0.6, 0)), labels.floatDone, palette.sage);
    }
    if (text) toast(text, good ? "good" : "bad");
    changed();
    const pause = Math.min(5.5, 1.6 + (read?.length ?? 0) * 0.02);
    void tween.wait(pause).then(() => {
      if (!d.alive() || state.done) return;
      if (state.round + 1 >= spec.rounds.length) return win();
      openRound(state.round + 1);
    });
  };

  return { stage, tween, spec, labels, scene, state, alive: d.alive, round, program, tiles, startValue, toast, note, changed, syncHover, idle, glide, jump, tick, lose, penalize, openRound, resume, finishRound };
}

export type Flow = ReturnType<typeof createFlow>;
