import * as THREE from "three";
import { constant, head, indexOf } from "lodash-es";
import { match } from "ts-pattern";
import { burst, shake } from "../engine";
import type { GameEvent, IsometricStage, Tweener } from "../engine";
import { writeErrors } from "./ledger";
import { starsFor } from "./rules";
import type { Scene } from "./scene";
import { createSailing } from "./sailing";
import { hudItems, type SessionState } from "./state";
import { fill, writeText } from "./text";
import type { Labels, Pair, Phase, Specification } from "./types";
import type { HarbourView } from "./harbour-parts";
import type { ToastTone } from "../engine/types";

export interface FlowDependencies {
  readonly stage: IsometricStage;
  readonly tween: Tweener;
  readonly specification: Specification;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

const PHASES: Phase[] = ["chart", "write", "voyage"];

/** Mistakes, phase changes, the ledger check, and how a level ends (sailing lives in `sailing.ts`). */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, alive } = dependencies;
  const { palette } = stage;
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const above = (anchor: THREE.Object3D | THREE.Vector3, y: number) =>
    (anchor instanceof THREE.Vector3 ? anchor : anchor.position).clone().setY(y);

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
    const celebrateHarbour = ({ group }: HarbourView) => burst(stage, above(group, 1.0), palette.gold, 10);
    scene.harbours.forEach(celebrateHarbour);
    await tween.wait(0.6);
    if (alive())
      emit({
        type: "win",
        stars: starsFor(state.mistakes, voyage.day, specification.targetDays),
        note: fill(labels.winNote, { days: voyage.day, par: specification.targetDays, mistakes: state.mistakes }),
      });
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
          .with("chart", constant(labels.introChart))
          .with("write", constant(labels.introWrite))
          .with("voyage", constant(labels.introVoyage))
          .exhaustive(),
        { par: specification.targetDays, deadline: specification.deadline }
      ),
      "info"
    );

  const later = (phase: Phase) =>
    match(phase)
      .with("write", constant(!!specification.write))
      .with("voyage", constant(true))
      .otherwise(constant(false));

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
    const errors = writeErrors(specification, state.ticks, state.vertexDraft);
    const first = head(errors);
    if (!first) {
      burst(stage, scene.ledger.center(), palette.sage, 16);
      return nextPhase(labels.writeDone);
    }
    state.flagged = first.card ?? null;
    const more = errors.length > 1 ? fill(labels.writeMore, { n: errors.length - 1 }) : "";
    await penalize(`${writeText(labels, specification, first)}${more}`, true);
  };

  const sailing = createSailing({ ...dependencies, hud, toast, penalize, win, lose, above });

  return { ...sailing, intro, nextPhase, drew, submit, penalize, lose, hud, toast };
}

export type Flow = ReturnType<typeof createFlow>;
