import { match } from "ts-pattern";
import { createTweener } from "../engine";
import type { GameContext, GameSession } from "../engine";
import { createActions } from "./actions";
import { createAudit } from "./audit";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { createOutcome } from "./outcome";
import { activeOf, kinLinks } from "./relation";
import { buildScene } from "./scene";
import { hudItems, type SessionState } from "./state";
import { createReasons } from "./text";
import { createTimers } from "./timers";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * One build of the village (wide or portrait arrangement) driving the shared
 * session state. `fresh` is false when the village is rebuilt after the
 * canvas turned between landscape and portrait: the level goes on as it was.
 */
export function createSession(context: GameContext<Spec, Labels>, state: SessionState, isPortrait: boolean, isFresh: boolean): GameSession {
  const { stage, level, labels, emit } = context;
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels, tween, isPortrait);
  const view = createView(spec, labels, scene);
  const seen = { hud: "" };
  const refresh = () => {
    view.sync(state);
    const items = hudItems(spec, state, labels);
    const key = JSON.stringify(items);
    if (key === seen.hud) return;
    seen.hud = key;
    emit({ type: "hud", items });
  };
  const reasons = createReasons(spec, labels, () => kinLinks(activeOf(spec, state.placed, state.struck)));
  const out = createOutcome({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const flow = createFlow({ stage, tween, spec, labels, scene, state, out, reasons, refresh, alive });
  const audit = createAudit({ tween, spec, labels, scene, state, out, reasons, refresh, alive });
  const actions = createActions({ stage, spec, labels, state, reasons, toast: out.toast, penalize: out.penalize, housed: flow.housed, changed: flow.changed });
  const controller = createController({ spec, labels, state, reasons, out, flow, audit, actions, refresh });
  const timers = createTimers({ spec, labels, state, out, refresh, changed: flow.changed });
  const input = createInput(stage, state, controller);
  const framer = createFramer(stage, scene.box, scene.nameH);

  framer.fit();
  if (isFresh) {
    flow.changed();
    match(state.phase)
      .with("audit", () => audit.intro())
      .with("declare", () => out.toast(labels.introDeclare, "info"))
      .with("place", () => out.toast(spec.strict ? labels.introStrict : labels.introPlace, "info"))
      .exhaustive();
  } else refresh();

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    framer.fit();
    scene.tick(elapsed);
    timers.tick(deltaSeconds);
  });

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
}
