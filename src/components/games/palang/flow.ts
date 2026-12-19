import * as THREE from "three";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { knownFrom, openClues, parOf } from "./clues";
import { matrixOf, starsFor, type Matrix } from "./rules";
import type { Scene } from "./scene";
import { blankKnown, blemishOf, hudItems, type Flash, type SessionState } from "./state";
import { fill } from "./text";
import { introText, optionsFor } from "./words";
import type { Labels, Spec, Step } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

const seen = (matrix: Matrix) => map(matrix, (row) => map(row, (isV): boolean | null => isV));
const ownOf = (matrix: Matrix) => map(matrix, (row, x) => !!row[x]);

/** Steps one after another, Babe Sanip's trust that mistakes cost, and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = deps;
  const { palette } = stage;
  const n = spec.tags.length;
  const base = () => matrixOf(spec.lists, n);
  const step = (): Step => spec.steps[state.step] ?? spec.steps[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const sync = () => {
    state.options = optionsFor(spec, state, step());
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const floatAt = (point: THREE.Vector3, text: string, color: string) => floatText(stage, scene.world(point.clone().setY(1.1)), text, color);

  /** The whole table shown as it truly is (trying, counting). */
  const reveal = () => {
    const m = base();
    Object.assign(state, { truth: m, known: seen(m), diag: ownOf(m) });
  };

  const setup = (step: Step) =>
    match(step)
      .with({ kind: "tebak" }, (tebakStep) => {
        const m = base();
        const clues = tebakStep.clues ?? [];
        const open = spec.open ?? [];
        Object.assign(state, { truth: m, known: knownFrom(m, open, openClues(clues, [])), diag: map(range(n), () => null), par: parOf(m, open, clues) });
      })
      .with({ kind: "tuding" }, (tudingStep) => {
        const own = ownOf(state.truth);
        Object.assign(state, { diag: map(state.diag, (isV, index) => isV ?? own[index]), claim: tudingStep.x });
      })
      .with({ kind: "coba" }, (cobaStep) => {
        reveal();
        state.claim = cobaStep.x;
      })
      .with({ kind: "diri" }, () => {
        const empty = map(range(n), () => map(range(n), () => false));
        Object.assign(state, { truth: empty, known: seen(empty), diag: map(range(n), () => null) });
      })
      .with({ kind: "hitung" }, () => {
        reveal();
        Object.assign(state, { phase: "kartu", turn: 0, handed: [] });
      })
      .with({ kind: "jebak" }, () => Object.assign(state, { phase: "d", fed: [], dSet: [], known: blankKnown(n) }))
      .with({ kind: "pilih" }, () => undefined)
      .exhaustive();

  const openStep = (index: number) => {
    const step = spec.steps[index];
    Object.assign(state, { step: index, phase: "main", opened: [], tried: [], flash: null, isBusy: false, claim: null, isUnmasked: false });
    setup(step);
    sync();
    toast(introText(labels, spec, step), "info");
  };

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    sync();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const win = () => {
    state.isDone = true;
    sync();
    const note = fill(labels.winNote, { m: state.mistakes, g: state.guesses, e: state.extra });
    emit({ type: "win", stars: starsFor(blemishOf(state), spec.stars), note });
  };

  const next = async (pause: number) => {
    await tween.wait(pause);
    if (!alive() || state.isDone) return;
    if (state.step + 1 < spec.steps.length) return openStep(state.step + 1);
    win();
  };

  /** A mistake: Babe Sanip trusts the reading a little less, and the concept says why. */
  const mistake = (why: string, at: THREE.Vector3, flash: Flash | null = null) => {
    Object.assign(state, { mistakes: state.mistakes + 1, trust: Math.max(0, state.trust - 1), flash });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    sync();
    if (state.trust <= 0) void lose(fill(labels.loseTrust, { why }));
  };

  /** A good move inside a step. */
  const good = (at: THREE.Vector3, text: string, flash: Flash | null = null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    sync();
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = (text: string, at: THREE.Vector3, flash: Flash | null = null) => {
    Object.assign(state, { isBusy: true, flash });
    burst(stage, scene.world(at.clone().setY(0.6)), palette.gold, 24);
    toast(text, "good");
    sync();
    void next(state.step + 1 < spec.steps.length ? 2.6 : 1.6);
  };

  return { step, toast, hud, sync, idle, openStep, mistake, good, finish, lose, floatAt, reveal, base };
}

export type Flow = ReturnType<typeof createFlow>;
