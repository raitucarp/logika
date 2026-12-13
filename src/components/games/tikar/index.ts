import { floor, forEach } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule, IsoStage } from "../engine";
import { formOf } from "./forms";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { buildScene } from "./scene";
import { keyCell } from "./rules";
import { createState, orderOf, timeLeft, type SessionState } from "./state";
import type { Labels, Spec } from "./types";

/** Screen shape of the canvas (wide until it has a size). */
const formNow = (stage: IsoStage) => {
  const [w, h] = [stage.canvas.clientWidth, stage.canvas.clientHeight];
  return w > 0 && h > 0 ? formOf(w, h) : "wide";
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
export const tikarGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels, tween, formNow(stage));
  const state = createState(spec);
  const ctl = createController({ spec, labels, state, scene, tween, flow: () => flow });
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh: ctl.refresh, alive: () => life.alive });
  const input = createInput(stage, spec, state, scene, ctl, flow);
  const framer = { current: createFramer(stage, scene.box) };

  /** Rebuild the yard for the canvas' new shape; the session state carries over (the scene object is shared). */
  const relayout = (s: SessionState) => {
    stage.clearRoot();
    Object.assign(scene, buildScene(stage, spec, labels, tween, formNow(stage)));
    framer.current = createFramer(stage, scene.box);
    const order = orderOf(spec, s);
    scene.board.show(order);
    scene.rack.showChoices(order.kind === "decode" ? order : null, s.wrong);
    scene.rack.setTools(s.tool, s.uses);
    // Inspection flags: an explained crossing that is dyed was wrong, a plain one is missing.
    forEach([...s.why.keys()], (key) => scene.mat.mark(keyCell(key), s.dyed.has(key) ? "wrong" : "miss"));
    ctl.refresh();
  };

  const stopTick = stage.onFrame((dt, elapsed) => {
    if (stage.canvas.clientWidth > 0 && stage.canvas.clientHeight > 0 && formNow(stage) !== scene.form) relayout(state);
    framer.current.fit();
    scene.loom.shuttle.position.y = 0.28 + Math.sin(elapsed * 3) * 0.03;
    if (state.done) return;
    const before = floor(timeLeft(spec, state));
    state.elapsed += dt;
    if (floor(timeLeft(spec, state)) !== before) flow.hud();
    if (timeLeft(spec, state) <= 0) flow.lose(labels.loseTime);
  });
  framer.current.fit();
  flow.openOrder(0);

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
