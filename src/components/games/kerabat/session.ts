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
import { hudItems } from "./hud-items";
import { type SessionState } from "./session-types";
import { createReasons } from "./text";
import { createTimers } from "./timers";
import { createView } from "./view";
import type { Labels, Specification } from "./types";

/**
 * One build of the village (wide or portrait arrangement) driving the shared
 * session state. `fresh` is false when the village is rebuilt after the
 * canvas turned between landscape and portrait: the level goes on as it was.
 */
export function createSession(
  context: GameContext<Specification, Labels>,
  state: SessionState,
  isPortrait: boolean,
  isFresh: boolean
): GameSession {
  const { stage, level, labels, emit } = context;
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels, tween, isPortrait);
  const view = createView(specification, labels, scene);
  const seen = { hud: "" };
  const refresh = () => {
    view.synchronize(state);
    const items = hudItems(specification, state, labels);
    const key = JSON.stringify(items);
    if (key === seen.hud) return;
    seen.hud = key;
    emit({ type: "hud", items });
  };
  const listActiveKinLinks = () => kinLinks(activeOf(specification, state.placed, state.struck));
  const reasons = createReasons(specification, labels, listActiveKinLinks);
  const out = createOutcome({ stage, tween, specification, labels, scene, state, emit, refresh, alive });
  const flow = createFlow({ stage, tween, specification, labels, scene, state, out, reasons, refresh, alive });
  const audit = createAudit({ tween, specification, labels, scene, state, out, reasons, refresh, alive });
  const actions = createActions({
    stage,
    specification,
    labels,
    state,
    reasons,
    toast: out.toast,
    penalize: out.penalize,
    housed: flow.housed,
    changed: flow.changed,
  });
  const controller = createController({ specification, labels, state, reasons, out, flow, audit, actions, refresh });
  const timers = createTimers({ specification, labels, state, out, refresh, changed: flow.changed });
  const input = createInput(stage, state, controller);
  const framer = createFramer(stage, scene.box, scene.nameHeight);

  framer.fit();
  if (isFresh) {
    flow.changed();
    const whenAudit = () => audit.intro();
    const whenDeclare = () => out.toast(labels.introDeclare, "info");
    const whenPlace = () => out.toast(specification.strict ? labels.introStrict : labels.introPlace, "info");
    match(state.phase).with("audit", whenAudit).with("declare", whenDeclare).with("place", whenPlace).exhaustive();
  } else refresh();
  const updateFrame = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    scene.tick(elapsed);
    timers.tick(deltaSeconds);
  };

  const stopTick = stage.onFrame(updateFrame);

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
