import * as THREE from "three";
import { ceil } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import { starsFor } from "./rules";
import { blemishOf, hudItems, startLinks, type Flash } from "./state";
import { fill } from "./text";
import { introOf } from "./words";
import type { Step } from "./types";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow-dependencies";

const OFFER_SECONDS = 8;

/** Steps one after another, Inaq Sinah's patience, Amaq Jamil's offers to count, and how a level ends. */
export function createFlow(dependencies: FlowDependencies) {
  const { stage, tween, specification, labels, scene, state, emit, refresh, onStep, alive } = dependencies;
  const { palette } = stage;
  const step = (): Step => specification.steps[state.step] ?? specification.steps[0];
  const toast = (text: string, tone: ToastTone) => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(specification, state, labels) });
  const synchronize = () => {
    hud();
    refresh();
  };
  const idle = () => !state.isBusy && !state.isDone;
  const floatAt = (point: THREE.Vector3 | null, text: string, color: string) =>
    floatText(stage, scene.world((point ?? new THREE.Vector3()).clone().setY(1.2)), text, color);

  const lose = async (reason: string) => {
    if (state.isDone) return;
    state.isDone = true;
    synchronize();
    await tween.wait(1.8);
    if (alive()) emit({ type: "lose", reason });
  };

  const openStep = (index: number) => {
    const step = specification.steps[index];
    Object.assign(state, {
      step: index,
      links: startLinks(step, state.history),
      selected: null,
      isFlipped: false,
      chained: step.kind === "rantai" && !!step.chained,
      asking: null,
      card: null,
      crossed: [],
      checking: null,
      buffer: "",
      far: null,
      flash: null,
      hover: null,
      isBusy: false,
    });
    onStep();
    synchronize();
    toast(introOf(labels, step), "info");
  };

  /** Patience lost: a mistake (or, with `counted`, a count that never ends). */
  const mistake = (why: string, flash: Flash | null, at: THREE.Vector3 | null, isCounted = false) => {
    Object.assign(state, {
      mistakes: state.mistakes + (isCounted ? 0 : 1),
      patience: Math.max(0, state.patience - 1),
      flash,
      selected: null,
    });
    shake(stage, 0.1, 0.3);
    floatAt(at, labels.floatWrong, palette.soga);
    toast(why, "bad");
    synchronize();
    if (state.patience <= 0) void lose(fill(labels.loseNote, { why }));
  };

  const win = () => {
    state.isDone = true;
    synchronize();
    const variables = {
      mistakes: state.mistakes,
      yielded: state.yielded,
      broken: state.broken,
      resisted: state.resisted,
    };
    emit({ type: "win", stars: starsFor(blemishOf(state)), note: fill(labels.winNote, variables) });
  };

  /** The step is done: celebrate, then the next step opens or the level is won. */
  const finish = async (text: string, flash: Flash | null, at: THREE.Vector3 | null) => {
    Object.assign(state, {
      isBusy: true,
      flash,
      selected: null,
      offerLeft: null,
      history: [...state.history, ...state.links],
    });
    burst(stage, scene.world((at ?? new THREE.Vector3()).clone().setY(0.8)), palette.gold, 26);
    toast(text, "good");
    synchronize();
    const hasMore = state.step + 1 < specification.steps.length;
    await tween.wait(hasMore ? 2.4 : 1.6);
    if (!alive() || state.isDone) return;
    if (hasMore) return openStep(state.step + 1);
    win();
  };

  /** A good move inside a step. */
  const good = (at: THREE.Vector3 | null, text: string, flash: Flash | null) => {
    state.flash = flash;
    floatAt(at, text, palette.sage);
    synchronize();
  };

  /** Runs `fn` after a pause during which input waits. */
  const later = async (seconds: number, action: VoidFunction) => {
    state.isBusy = true;
    await tween.wait(seconds);
    if (!alive() || state.isDone) return;
    state.isBusy = false;
    action();
  };

  /** Amaq Jamil offers to count at the level's set times; an offer left alone is a temptation resisted. */
  const tickOffers = (deltaSeconds: number) => {
    if (!idle()) return;
    state.clock += deltaSeconds;
    if (state.offerLeft !== null) {
      const before = ceil(state.offerLeft);
      state.offerLeft -= deltaSeconds;
      if (state.offerLeft > 0) return void (ceil(state.offerLeft) !== before && refresh());
      Object.assign(state, { offerLeft: null, resisted: state.resisted + 1 });
      toast(labels.resisted, "good");
      return synchronize();
    }
    const at = (specification.tempt ?? [])[state.offersDone];
    if (at === undefined || state.clock < at) return;
    Object.assign(state, { offerLeft: OFFER_SECONDS, offersDone: state.offersDone + 1 });
    toast(labels.offer, "info");
    synchronize();
  };

  return { step, toast, hud, synchronize, idle, openStep, mistake, finish, good, lose, later, tickOffers, floatAt };
}

export type Flow = ReturnType<typeof createFlow>;
