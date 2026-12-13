import { compact } from "lodash-es";
import { createTweener } from "../engine";
import type { GameContext, GameModule, IsoStage, StagePointer } from "../engine";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { TALL_ASPECT } from "./look";
import { climbPhase } from "./phase-climb";
import { growPhase } from "./phase-grow";
import { prunePhase } from "./phase-prune";
import { sproutPhase } from "./phase-sprout";
import { tasksPhase } from "./phase-tasks";
import { widePlan } from "./plan";
import { bestTall } from "./plan-pick";
import { addressTree, addrOf } from "./rules-address";
import { buildScene } from "./scene";
import type { SessionState } from "./state";
import type { Labels, Spec } from "./types";

/** Portrait phones get the tall arrangement (banyan, seed tray and papan stacked); a tall level stays tall a little past the line, so a resize hovering on it does not restart the level over and over. */
const isTall = (stage: IsoStage, now = false) => {
  const { clientWidth: w, clientHeight: h } = stage.canvas;
  return w > 0 && h > 0 && w / h < TALL_ASPECT + (now ? 0.05 : 0);
};

interface Session {
  dispose: () => void;
  onPointer: (p: StagePointer) => void;
  onKey: (key: string) => boolean;
}

/** One play of the level in one arrangement. */
function startSession({ stage, level, labels, emit }: GameContext<Spec, Labels>, tall: boolean): Session {
  const spec = level.spec;
  const life = { alive: true };
  const plan = tall ? bestTall(spec, labels) : widePlan(spec);
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, plan, tween);
  const state: SessionState = {
    blessings: spec.blessings,
    mistakes: 0,
    waste: 0,
    hover: null,
    busy: false,
    done: false,
    tree: plan.tree ?? addressTree(spec.sprout?.base ?? "binary", [""]),
  };
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, alive: () => life.alive });
  const ctx = flow.ctx;
  const posOf = (id: string) => plan.pos[id] ?? plan.addrAt(addrOf(id));
  const phases = compact([
    spec.grow && plan.tree ? growPhase(ctx, plan.tree, plan.pos) : null,
    spec.sprout ? sproutPhase(ctx, spec.sprout) : null,
    spec.prune && spec.knots && plan.tree ? prunePhase(ctx, spec.knots, plan.tree, plan.pos) : null,
    spec.tasks?.length ? tasksPhase(ctx, spec.tasks, posOf) : null,
    spec.climb ? climbPhase(ctx, spec.climb) : null,
  ]);
  const input = createInput(stage, state, flow);
  const framer = createFramer(stage, scene.frameBox(), plan.tall);
  framer.fit();
  flow.start(phases);

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.tick(dt, elapsed);
  });

  return {
    dispose: () => {
      life.alive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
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
 * When the canvas turns between wide and tall the level is laid out afresh
 * in the other arrangement (and starts over).
 */
export const beringinGame: GameModule<Spec, Labels> = (game) => {
  const { stage } = game;
  const held = { tall: isTall(stage), session: null as Session | null };
  held.session = startSession(game, held.tall);
  const stopWatch = stage.onFrame(() => {
    const tall = isTall(stage, held.tall);
    if (tall === held.tall) return;
    held.session?.dispose();
    stage.clearRoot();
    held.tall = tall;
    held.session = startSession(game, tall);
  });

  return {
    dispose: () => {
      stopWatch();
      held.session?.dispose();
    },
    onPointer: (p) => held.session?.onPointer(p),
    onKey: (k) => held.session?.onKey(k) ?? false,
  };
};
