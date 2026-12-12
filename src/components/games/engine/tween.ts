import { clamp, keys, mapValues, pick } from "lodash-es";
import type { IsoStage } from "./types";

export type Ease = (t: number) => number;

export const EASE = {
  linear: (t: number) => t,
  outCubic: (t: number) => 1 - (1 - t) ** 3,
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  outBounce: (t: number) => {
    const n = 7.5625;
    const d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t - 1.5 / d) ** 2 + 0.75;
    if (t < 2.5 / d) return n * (t - 2.25 / d) ** 2 + 0.9375;
    return n * (t - 2.625 / d) ** 2 + 0.984375;
  },
} satisfies Record<string, Ease>;

type NumericRecord = Record<string, number>;

interface Running {
  target: NumericRecord;
  from: NumericRecord;
  to: NumericRecord;
  duration: number;
  ease: Ease;
  elapsed: number;
  resolve: () => void;
}

/**
 * Frame-driven tweens bound to a stage. `to` animates numeric fields of any
 * object (a `Vector3`, `Euler`, material, or plain record) and resolves when
 * done, so sequences read top to bottom with `await`.
 */
export function createTweener(stage: IsoStage) {
  const running = new Set<Running>();
  const step = (dt: number) =>
    running.forEach((tw) => {
      tw.elapsed += dt;
      const t = tw.ease(clamp(tw.elapsed / tw.duration, 0, 1));
      keys(tw.to).forEach((k) => {
        tw.target[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * t;
      });
      if (tw.elapsed >= tw.duration) {
        running.delete(tw);
        tw.resolve();
      }
    });
  const unsubscribe = stage.onFrame(step);

  const to = <T extends object>(target: T, values: Partial<Record<keyof T, number>>, seconds: number, ease: Ease = EASE.outCubic) =>
    new Promise<void>((resolve) => {
      const record = target as unknown as NumericRecord;
      const toValues = values as NumericRecord;
      running.add({
        target: record,
        from: mapValues(pick(record, keys(toValues)), Number),
        to: toValues,
        duration: Math.max(0.0001, seconds),
        ease,
        elapsed: 0,
        resolve,
      });
    });

  const wait = (seconds: number) => to({ t: 0 }, { t: 1 }, seconds, EASE.linear);

  return {
    to,
    wait,
    cancelAll: () => running.clear(),
    dispose: () => {
      running.clear();
      unsubscribe();
    },
  };
}

export type Tweener = ReturnType<typeof createTweener>;
