import { floor, map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule, IsoStage } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { roundInfo } from "./round";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/** In-world text grows on portrait phones, where the hill is fitted to the narrow width. */
const textScale = (stage: IsoStage) => {
  const rect = stage.canvas.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.width / rect.height < 1.1 ? 1.3 : 1;
};

/**
 * "Tangga Candi Berundak": a stacking and scheduling puzzle on a hillside
 * sanctuary. Offering stones go onto stepped terraces; the elders' rules
 * (slips, cards, or the meaning of ⊆, "divides", "no longer than", "initial
 * segment") form an order: a stone below another must stand on a lower
 * terrace, incomparable stones may share one, tied stones of a preorder must.
 * Build each punden as low as the order and the terrace width allow, burn or
 * carve the diagonal slips to turn ≤ into < and back, and strike the gong when
 * no punden can satisfy the rules.
 */
export const undakGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const alive = () => life.alive;
  const tween = createTweener(stage);
  const infos = map(spec.rounds, roundInfo);
  const scene = buildScene(stage, spec, labels, textScale(stage));
  const state = createState(spec, infos[0]);
  const view = createView(spec, labels, scene, () => infos[state.round] ?? infos[0]);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, infos, emit, refresh, alive });
  const ctl = createController(stage, spec, labels, state, scene, flow, refresh);
  const input = createInput(stage, state, ctl, flow);

  scene.setRound(infos[0]);
  refresh();
  const framer = createFramer(stage, scene.frameBox());
  framer.fit();
  scene.dropIn();
  flow.hud();
  flow.intro();

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.tick(dt, elapsed);
    if (state.time === null || state.done) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - dt);
    if (floor(state.time) !== before) flow.hud();
    if (state.time <= 0) void flow.lose(labels.loseTime, 0.5);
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
