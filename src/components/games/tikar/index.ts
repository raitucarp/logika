import { floor, forEach } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule, IsometricStage } from "../engine";
import { formOf } from "./forms";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { buildScene } from "./scene";
import { keyCell } from "./rules";
import { createState, orderOf, timeLeft, type SessionState } from "./state";
import type { Labels, Specification } from "./types";

/** Screen shape of the canvas (wide until it has a size). */
const formNow = ({ canvas }: IsometricStage) => {
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  return width > 0 && height > 0 ? formOf(width, height) : "wide";
};

/**
 * "Tikar Anyaman Relasi": a weaving and dyeing puzzle on a village loom.
 * Weft rows are the first element of a pair, warp columns the second, so
 * every crossing is a pair ⟨x, y⟩ of A² and every mat is a relation R ⊆ A².
 * Customers order mats by rule (in words or as a set): the player dyes
 * crossings with limited dye, uses row, column and pattern stamps (Id, <, >,
 * A²) to build unions such as ≤ = < ∪ Id, delivers the mat for inspection
 * (failed inspections and the market's closing time end the level), and
 * later reads old mats back into rules. When the canvas changes shape (phone,
 * tablet portrait, wide) the yard is rebuilt for it, keeping the session.
 */
export const tikarGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels, tween, formNow(stage));
  const state = createState(specification);
  const readFlow = () => flow;
  const controller = createController({ specification, labels, state, scene, tween, flow: readFlow });
  const isGameAlive = () => life.isAlive;
  const flow = createFlow({
    stage,
    tween,
    specification,
    labels,
    scene,
    state,
    emit,
    refresh: controller.refresh,
    alive: isGameAlive,
  });
  const input = createInput(stage, specification, state, scene, controller, flow);
  const framer = { current: createFramer(stage, scene.box) };

  /** Rebuild the yard for the canvas' new shape; the session state carries over (the scene object is shared). */
  const relayout = (state: SessionState) => {
    stage.clearRoot();
    Object.assign(scene, buildScene(stage, specification, labels, tween, formNow(stage)));
    framer.current = createFramer(stage, scene.box);
    const order = orderOf(specification, state);
    scene.board.show(order);
    scene.rack.showChoices(order.kind === "decode" ? order : null, state.wrong);
    scene.rack.setTools(state.tool, state.uses);
    const markMaterial = (key: string) => scene.material.mark(keyCell(key), state.dyed.has(key) ? "wrong" : "miss");
    // Inspection flags: an explained crossing that is dyed was wrong, a plain one is missing.
    forEach([...state.why.keys()], markMaterial);
    controller.refresh();
  };
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    if (stage.canvas.clientWidth > 0 && stage.canvas.clientHeight > 0 && formNow(stage) !== scene.form) relayout(state);
    framer.current.fit();
    scene.loom.shuttle.position.y = 0.28 + Math.sin(elapsed * 3) * 0.03;
    if (state.isDone) return;
    const before = floor(timeLeft(specification, state));
    state.elapsed += deltaSeconds;
    if (floor(timeLeft(specification, state)) !== before) flow.hud();
    if (timeLeft(specification, state) <= 0) flow.lose(labels.loseTime);
  };

  const stopTick = stage.onFrame(advanceFrame);
  framer.current.fit();
  flow.openOrder(0);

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
