import { compact } from "lodash-es";
import { createTweener } from "../engine";
import type { GameContext, GameModule, IsometricStage, StagePointer } from "../engine";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL_ASPECT, type Shape } from "./look";
import { climbPhase } from "./phase-climb";
import { growPhase } from "./phase-grow";
import { prunePhase } from "./phase-prune";
import { sproutPhase } from "./phase-sprout";
import { tasksPhase } from "./phase-tasks";
import { bestPlan } from "./plan-pick";
import { addressTree, addressOf } from "./rules-address";
import { buildScene } from "./scene";
import type { SessionState } from "./state";
import { treeOf } from "./tree";
import type { Labels, Specification } from "./types";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = ({ canvas }: IsometricStage, was: Shape | null = null) => {
  const { clientWidth: width, clientHeight: height } = canvas;
  return width > 0 && height > 0
    ? shapeOf(width, height, TALL_ASPECT + (was && was !== "wide" ? 0.05 : 0))
    : (was ?? "wide");
};

interface Session {
  readonly dispose: () => void;
  readonly busy: () => boolean;
  readonly onPointer: (pointer: StagePointer) => void;
  readonly onKey: (key: string) => boolean;
}

/** One build of the alaman (for one canvas shape) playing the shared session state; `fresh` is false after a rebuild. */
function startSession(
  { stage, level, labels, emit }: GameContext<Specification, Labels>,
  state: SessionState,
  shape: Shape,
  isFresh: boolean
): Session {
  const { specification } = level;
  const life = { isAlive: true };
  const plan = bestPlan(specification, labels, shape);
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, plan, tween);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, alive: isSessionAlive });
  const context = flow.context;
  const positionOf = (id: string) => plan.positions[id] ?? plan.addressAt(addressOf(id));
  const phases = compact([
    specification.grow && plan.tree ? growPhase(context, plan.tree, plan.positions) : null,
    specification.sprout ? sproutPhase(context, specification.sprout) : null,
    specification.prune && specification.knots && plan.tree
      ? prunePhase(context, specification.knots, plan.tree, plan.positions)
      : null,
    specification.tasks?.length ? tasksPhase(context, specification.tasks, positionOf) : null,
    specification.climb ? climbPhase(context, specification.climb) : null,
  ]);
  const input = createInput(stage, state, flow);
  const framer = createFramer(stage, plan.box);
  framer.fit();
  flow.start(phases, isFresh);
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    scene.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceFrame);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
    },
    busy: () => state.isBusy || state.isDone || !!flow.phase()?.busy?.(),
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
}

interface BeringinGameHeld {
  shape: Shape;
  session: Session | null;
}

/**
 * "Beringin Silsilah": a growing and grafting builder under the hariara of
 * Huta Hariara. The player grafts the tarombo seed by seed onto exactly one
 * parent (the root alone stands on the soil), prunes wild growth (aerial
 * roots, fused twigs, loops) until the banyan is a tree again, grows address
 * trees {0,1}* and ℕ* closed under ⊑, hangs lanterns on successors, lines and
 * branches, and finally climbs with Bonar into the fog, always choosing the
 * child that carries infinitely many knots (Kőnig's lemma).
 *
 * When the canvas changes shape (a phone or tablet turned, a window resized)
 * the alaman is laid out afresh around the same session state: what was
 * planted, pruned, sprouted and answered stays, and the level goes on.
 */
export const beringinGame: GameModule<Specification, Labels> = (game) => {
  const { stage, level } = game;
  const { specification } = level;
  const state: SessionState = {
    blessings: specification.blessings,
    mistakes: 0,
    waste: 0,
    hover: null,
    isBusy: false,
    isDone: false,
    tree: specification.knots ? treeOf(specification.knots) : addressTree(specification.sprout?.base ?? "binary", [""]),
    step: 0,
    memo: {},
  };
  const held: BeringinGameHeld = { shape: shapeNow(stage), session: null };
  held.session = startSession(game, state, held.shape, true);
  const rebuildOnShapeChange = () => {
    const shape = shapeNow(stage, held.shape);
    if (shape === held.shape || held.session?.busy()) return;
    held.session?.dispose();
    stage.clearRoot();
    Object.assign(state, { hover: null });
    held.shape = shape;
    held.session = startSession(game, state, shape, false);
  };
  const stopWatch = stage.onFrame(rebuildOnShapeChange);

  return {
    dispose: () => {
      stopWatch();
      held.session?.dispose();
    },
    onPointer: (pointer) => held.session?.onPointer(pointer),
    onKey: (key) => held.session?.onKey(key) ?? false,
  };
};
