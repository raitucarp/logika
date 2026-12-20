import { clamp, keys } from "lodash-es";
import type { IsometricStage } from "./types";

type Resolve = (value: void | PromiseLike<void>) => void;

export type Ease = (progress: number) => number;

const MIN_DURATION = 0.0001;
const BOUNCE_STRENGTH = 7.5625;
const BOUNCE_SPAN = 2.75;

/** One hop of the bounce: a parabola centred at `center` (in spans) that bottoms out at `floor`. */
const hop = (progress: number, center: number, floor: number) =>
  BOUNCE_STRENGTH * (progress - center / BOUNCE_SPAN) ** 2 + floor;

const outBounce = (progress: number) => {
  if (progress < 1 / BOUNCE_SPAN) return BOUNCE_STRENGTH * progress * progress;
  if (progress < 2 / BOUNCE_SPAN) return hop(progress, 1.5, 0.75);
  if (progress < 2.5 / BOUNCE_SPAN) return hop(progress, 2.25, 0.9375);
  return hop(progress, 2.625, 0.984375);
};

export const EASE = {
  linear: (progress: number) => progress,
  outCubic: (progress: number) => 1 - (1 - progress) ** 3,
  inOutCubic: (progress: number) => (progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2),
  outBack: (progress: number) => 1 + 2.70158 * (progress - 1) ** 3 + 1.70158 * (progress - 1) ** 2,
  outBounce,
} satisfies Record<string, Ease>;

interface FieldTween {
  readonly field: string;
  readonly from: number;
}

interface RunningTween {
  readonly target: object;
  readonly goal: object;
  readonly fieldTweens: readonly FieldTween[];
  readonly duration: number;
  readonly ease: Ease;
  readonly resolve: () => void;
  elapsedSeconds: number;
}

type TweenGoal<Value extends object> = Partial<Record<keyof Value, number>>;

const readNumber = (source: object, field: string) => Number(Reflect.get(source, field));

/**
 * Frame-driven tweens bound to a stage. `to` animates numeric fields of any
 * object (a `Vector3`, `Euler`, material, or plain record) and resolves when
 * done, so sequences read top to bottom with `await`.
 */
export function createTweener(stage: IsometricStage) {
  const runningTweens = new Set<RunningTween>();

  const advance = (tween: RunningTween, deltaSeconds: number) => {
    const { target, goal, fieldTweens, duration, ease, resolve } = tween;
    tween.elapsedSeconds += deltaSeconds;
    const progress = ease(clamp(tween.elapsedSeconds / duration, 0, 1));
    const advanceField = ({ field, from }: FieldTween) => {
      const current = from + (readNumber(goal, field) - from) * progress;
      Reflect.set(target, field, current);
    };
    fieldTweens.forEach(advanceField);
    if (tween.elapsedSeconds < duration) return;
    runningTweens.delete(tween);
    resolve();
  };
  const advanceAllTweens = (deltaSeconds: number) => {
    const advanceTween = (tween: RunningTween) => advance(tween, deltaSeconds);
    return runningTweens.forEach(advanceTween);
  };

  const stopFrames = stage.onFrame(advanceAllTweens);

  const to = <Value extends object>(
    target: Value,
    goal: TweenGoal<Value>,
    seconds: number,
    ease: Ease = EASE.outCubic
  ) => {
    const startTween = (resolve: Resolve) => {
      const createFieldTween = (field: string) => ({ field, from: readNumber(target, field) });
      const fieldTweens = keys(goal).map(createFieldTween);
      const duration = Math.max(MIN_DURATION, seconds);
      runningTweens.add({ target, goal, fieldTweens, duration, ease, resolve, elapsedSeconds: 0 });
    };
    return new Promise<void>(startTween);
  };

  const wait = (seconds: number) => to({ progress: 0 }, { progress: 1 }, seconds, EASE.linear);
  const cancelAll = () => runningTweens.clear();
  const dispose = () => {
    cancelAll();
    stopFrames();
  };

  return { to, wait, cancelAll, dispose };
}

export type Tweener = ReturnType<typeof createTweener>;
