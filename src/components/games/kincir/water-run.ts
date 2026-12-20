import { filter, map, uniq } from "lodash-es";
import { floatText } from "../engine";
import { chuteEnds } from "./chutes";
import type { Flow } from "./flow";
import { judgeRun, outOf } from "./chute-rules";
import { runText } from "./verdict";
import type { BuildRound, ChuteSpecification } from "./types";

export interface WaterRunContext {
  scene: Flow["scene"];
  state: Flow["state"];
  tween: Flow["tween"];
  card: () => BuildRound | null;
  idle: Flow["idle"];
  changed: Flow["changed"];
  stage: Flow["stage"];
  above: Flow["above"];
  labels: Flow["labels"];
  alive: Flow["alive"];
  finishRound: Flow["finishRound"];
  penalize: Flow["penalize"];
}

export const createWaterRun = ({
  scene,
  state,
  tween,
  card,
  idle,
  changed,
  stage,
  above,
  labels,
  alive,
  finishRound,
  penalize,
}: WaterRunContext) => {
  /** Every sack with one chute slides down it into its bakul. */
  const pour = async (buildRound: BuildRound) => {
    const { bins, baskets } = scene.held;
    const isLengthOfOne = ([sack]: ChuteSpecification) => outOf(state.layout, sack).length === 1;
    const single = filter(state.layout, isLengthOfOne);
    const slideSack = ([sack, basket]: ChuteSpecification) => {
      const bin = bins[sack]?.group.position;
      const position = baskets[basket]?.group.position;
      if (!bin || !position) return Promise.resolve();
      const { from, to } = chuteEnds(bin.x, position.x, scene.plan.mill);
      return scene.fly(
        [
          bin.clone().setY(scene.plan.mill.loft + 0.5),
          from.clone().setY(from.y + 0.1),
          to.clone().setY(to.y + 0.1),
          position.clone().setY(0.2),
        ],
        1.1
      );
    };
    await Promise.all(map(single, slideSack));
    const raiseMound = (basket: string) => {
      const leadsToBasket = (chute: ChuteSpecification) => chute[1] === basket;
      const sackCount = filter(single, leadsToBasket).length;
      const mound = baskets[basket]?.mound;
      if (mound) void tween.to(mound.scale, { y: Math.min(1, 0.45 + 0.25 * sackCount) }, 0.4);
    };
    uniq(map(single, 1)).forEach(raiseMound);
    return buildRound;
  };

  const run = async () => {
    const buildRound = card();
    if (!buildRound || !idle()) return;
    const runVerdict = judgeRun(buildRound, state.layout);
    Object.assign(state, { isBusy: true, chosen: null });
    scene.scenery.setSpeed(3.5);
    changed();
    const isJam = runVerdict.kind === "none" || runVerdict.kind === "split";
    if (isJam) {
      const bad = runVerdict.kind === "none" ? runVerdict.sacks : [runVerdict.sack];
      const shakeJammedSack = (sack: string) => {
        const bin = scene.held.bins[sack];
        bin?.bump();
        if (bin) floatText(stage, above(bin.group, 2.2), labels.floatJam, stage.palette.soga);
      };
      bad.forEach(shakeJammedSack);
      await tween.wait(0.7);
    } else await pour(buildRound);
    if (!alive()) return;
    scene.scenery.setSpeed(0.6);
    if (runVerdict.kind === "ok") return finishRound(buildRound.done);
    state.isBusy = false;
    penalize(runText(labels, buildRound, runVerdict));
    await tween.wait(0.6);
    if (alive() && !state.isBusy) scene.emptyBaskets();
  };

  return { run };
};
