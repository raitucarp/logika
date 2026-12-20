import { floor, map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { roomOf } from "./layout";
import { layoutKey, lookFor } from "./look";
import { measureTexts } from "./measure";
import { roundInformation } from "./round";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";

/**
 * "Tangga Candi Berundak": a stacking and scheduling puzzle on a hillside
 * sanctuary. Offering stones go onto stepped terraces; the elders' rules
 * (slips, cards, or the meaning of ⊆, "divides", "no longer than", "initial
 * segment") form an order: a stone below another must stand on a lower
 * terrace, incomparable stones may share one, tied stones of a preorder must.
 * Build each punden as low as the order and the terrace width allow, burn or
 * carve the diagonal slips to turn ≤ into < and back, and strike the gong when
 * no punden can satisfy the rules. On portrait canvases the boards, the
 * yard, the elder and the gong stack above and below the punden, on wide ones
 * they stand beside it; resizing rebuilds the hill (labels sized from the
 * canvas pixels) and keeps the session going.
 */
export const undakGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const information = map(specification.rounds, roundInformation);
  const room = roomOf(specification);
  const measures = measureTexts(specification, labels, room.terraces);
  const size = () => [stage.canvas.clientWidth, stage.canvas.clientHeight] as const;
  const laid = { key: layoutKey(...size()) };
  const scene = buildScene(stage, specification, labels, lookFor(measures, room, ...size()));
  const state = createState(specification, information[0]);
  const readCurrentRound = () => information[state.round] ?? information[0];
  const view = createView(specification, labels, scene, readCurrentRound);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, information, emit, refresh, alive });
  const controller = createController(stage, specification, labels, state, scene, flow, refresh);
  const input = createInput(stage, state, controller, flow);

  scene.setRound(information[0]);
  refresh();
  const framer = createFramer(stage, scene.frameBox());
  framer.fit();
  scene.dropIn();
  flow.hud();
  flow.intro();

  /** A canvas that changed shape or size gets its own layout and label size, stones where the session has them. */
  const relayout = () => {
    const key = layoutKey(...size());
    if (key === laid.key) return;
    laid.key = key;
    scene.dispose();
    Object.assign(scene, buildScene(stage, specification, labels, lookFor(measures, room, ...size())));
    scene.setRound(information[state.round] ?? information[0]);
    refresh();
    scene.settle();
    framer.refit(scene.frameBox());
  };
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    relayout();
    framer.fit();
    scene.tick(deltaSeconds, elapsed);
    if (state.time === null || state.isDone) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - deltaSeconds);
    if (floor(state.time) !== before) flow.hud();
    if (state.time <= 0) void flow.lose(labels.loseTime, 0.5);
  };

  const stopTick = stage.onFrame(advanceFrame);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
