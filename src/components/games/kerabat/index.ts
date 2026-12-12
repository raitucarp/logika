import { match } from "ts-pattern";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createAudit } from "./audit";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { createOutcome } from "./outcome";
import { activeOf, kinLinks } from "./relation";
import { buildScene } from "./scene";
import { createState, hudItems } from "./state";
import { createReasons } from "./text";
import { createTimers } from "./timers";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * "Kampung Sekerabat": a merge-and-cluster deduction puzzle in a Ngada
 * village on Gunung Inerie. Villagers climb the stone stair with kinship testimonies; every
 * house is one equivalence class. Kinship is reflexive (a newcomer with
 * no kin gets a house of their own), symmetric (a rope binds both ways) and
 * transitive (a chain of testimonies puts its ends under one roof, so news
 * that links two houses merges whole families: [x] = [y] iff Rxy). Roofs and
 * labour are scarce, the elder's council costs a betel offering when it
 * finds kin apart or strangers together, lies must be struck when a "not
 * kin" testimony clashes with a chain, the number of classes |A/R| must
 * sometimes be named before building, festival lanterns are housed by
 * remainder (a ≡ b mod n), and clerks' proposals must be checked for being
 * a true partition: covering everyone, never overlapping, no empty house.
 */
export const kerabatGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const alive = () => life.alive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels, tween);
  const state = createState(spec);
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
  const ctl = createController({ spec, labels, state, reasons, out, flow, audit, actions, refresh });
  const timers = createTimers({ spec, labels, state, out, refresh, changed: flow.changed });
  const input = createInput(stage, state, ctl);
  const framer = createFramer(stage, scene.box);

  framer.fit();
  flow.changed();
  match(state.phase)
    .with("audit", () => audit.intro())
    .with("declare", () => out.toast(labels.introDeclare, "info"))
    .with("place", () => out.toast(spec.strict ? labels.introStrict : labels.introPlace, "info"))
    .exhaustive();

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.tick(elapsed);
    timers.tick(dt);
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
