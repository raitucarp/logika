import { compact, map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule, IsoStage } from "../engine";
import { createFlow } from "./flow";
import { createFramer, legibleScale, screenBox, siteToWorld } from "./frame";
import { createInput } from "./input";
import { addressPos } from "./layout";
import { climbPhase } from "./phase-climb";
import { growPhase } from "./phase-grow";
import { prunePhase } from "./phase-prune";
import { sproutPhase } from "./phase-sprout";
import { tasksPhase } from "./phase-tasks";
import { panelPoints, planOf } from "./plan";
import { addressTree, addrOf } from "./rules-address";
import { buildScene } from "./scene";
import type { SessionState } from "./state";
import type { Labels, Spec } from "./types";

/** In-world text grows on portrait phones, where the alaman is fitted to the narrow width. */
const portraitScale = (stage: IsoStage) => {
  const rect = stage.canvas.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.width / rect.height < 1.1 ? 1.3 : 1;
};

/**
 * "Beringin Silsilah": a growing and grafting builder under the hariara of
 * Huta Hariara. The player grafts the tarombo seed by seed onto exactly one
 * parent (the root alone stands on the soil), prunes wild growth (aerial
 * roots, fused twigs, loops) until the banyan is a tree again, grows address
 * trees {0,1}* and ℕ* closed under ⊑, hangs lanterns on successors, lines and
 * branches, and finally climbs with Bonar into the fog, always choosing the
 * child that carries infinitely many knots (Kőnig's lemma).
 */
export const beringinGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const plan = planOf(spec);
  const estimate = screenBox([], map([...plan.points, ...panelPoints(plan, 1)], siteToWorld));
  const ui = legibleScale(estimate) * portraitScale(stage);
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, plan, ui, tween);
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
  const posOf = (id: string) => plan.pos[id] ?? addressPos(spec.sprout?.base ?? "binary", addrOf(id));
  const phases = compact([
    spec.grow && plan.tree ? growPhase(ctx, plan.tree, plan.pos) : null,
    spec.sprout ? sproutPhase(ctx, spec.sprout) : null,
    spec.prune && spec.knots && plan.tree ? prunePhase(ctx, spec.knots, plan.tree, plan.pos) : null,
    spec.tasks?.length ? tasksPhase(ctx, spec.tasks, posOf) : null,
    spec.climb ? climbPhase(ctx, spec.climb) : null,
  ]);
  const input = createInput(stage, state, flow);
  const framer = createFramer(stage, scene.frameBox());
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
};
