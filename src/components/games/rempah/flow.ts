import * as THREE from "three";
import { head, indexOf } from "lodash-es";
import { match } from "ts-pattern";
import { burst, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { writeErrors } from "./ledger";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import { createSailing } from "./sailing";
import { hudItems, type SessionState } from "./state";
import { fill, writeText } from "./text";
import type { Labels, Pair, Phase, Spec } from "./types";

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

const PHASES: Phase[] = ["chart", "write", "voyage"];

/** Mistakes, phase changes, the ledger check, and how a level ends (sailing lives in `sailing.ts`). */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, emit, refresh, alive } = deps;
  const { palette } = stage;
  const hud = () => emit({ type: "hud", items: hudItems(spec, state, labels) });
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const above = (o: THREE.Object3D | THREE.Vector3, y: number) => (o instanceof THREE.Vector3 ? o : o.position).clone().setY(y);

  const lose = async (reason: string, wait = 0.8) => {
    if (state.isDone) return;
    state.isDone = true;
    hud();
    refresh();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  const win = async () => {
    if (state.isDone) return;
    state.isDone = true;
    const { voyage } = state;
    hud();
    refresh();
    scene.harbours.forEach(({ group }) => burst(stage, above(group, 1.0), palette.gold, 10));
    await tween.wait(0.6);
    if (alive()) emit({ type: "win", stars: starsFor(state.mistakes, voyage.day, spec.par), note: fill(labels.winNote, { days: voyage.day, par: spec.par, mistakes: state.mistakes }) });
  };

  /** A mistake always costs stars; ledger and report mistakes also cost the harbour master's patience. */
  const penalize = async (why: string, isCostly: boolean) => {
    Object.assign(state, { mistakes: state.mistakes + 1, warnings: state.warnings - (isCostly ? 1 : 0) });
    shake(stage, 0.08, 0.28);
    toast(why, "bad");
    hud();
    refresh();
    if (state.warnings <= 0) await lose(fill(labels.loseTrust, { why }), 1.2);
  };

  const intro = () =>
    toast(
      fill(
        match(state.phase)
          .with("chart", () => labels.introChart)
          .with("write", () => labels.introWrite)
          .with("voyage", () => labels.introVoyage)
          .exhaustive(),
        { par: spec.par, deadline: spec.deadline }
      ),
      "info"
    );

  const later = (phase: Phase) => match(phase).with("write", () => !!spec.write).with("voyage", () => true).otherwise(() => false);

  /** The current task is done: a short pause, then the next one (the voyage always comes last). */
  const nextPhase = async (message: string) => {
    state.isBusy = true;
    toast(message, "good");
    hud();
    refresh();
    await tween.wait(1.1);
    if (!alive()) return;
    const next = PHASES.slice(indexOf(PHASES, state.phase) + 1).find(later) ?? "voyage";
    Object.assign(state, { phase: next, from: null, flagged: null, isBusy: false });
    hud();
    refresh();
    intro();
  };

  /** A freshly drawn lane: a splash where it starts. */
  const drew = (pair: Pair) => burst(stage, above(scene.anchorOf(pair[0]), 0.5), palette.paper, 8);

  const submit = async () => {
    const errors = writeErrors(spec, state.ticks, state.vDraft);
    const first = head(errors);
    if (!first) {
      burst(stage, scene.ledger.center(), palette.sage, 16);
      return nextPhase(labels.writeDone);
    }
    state.flagged = first.card ?? null;
    const more = errors.length > 1 ? fill(labels.writeMore, { n: errors.length - 1 }) : "";
    await penalize(`${writeText(labels, spec, first)}${more}`, true);
  };

  const sailing = createSailing({ ...deps, hud, toast, penalize, win, lose, above });

  return { ...sailing, intro, nextPhase, drew, submit, penalize, lose, hud, toast };
}

export type Flow = ReturnType<typeof createFlow>;
