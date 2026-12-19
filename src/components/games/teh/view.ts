import { filter } from "lodash-es";
import { match } from "ts-pattern";
import { posOf } from "./plan";
import { statusOf } from "./play";
import { bushes, lineOf, railed, same } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { HoverTone } from "./tags";
import { fill, pairText } from "./text";
import type { Labels, Pair, Spec } from "./types";

/**
 * Keeps the garden in step with the session state: picked bushes, laid
 * rails, the sight line and rings of the aimed point with its tag, the hover
 * ring, and the bound lines of a range order with their names.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { lines, tags, garden } = scene;
  const { hoverOld, hoverNew, hoverYoung, hoverPicked, hoverBlocked, hoverRock, hoverRavine, hoverFactory, boundLo, boundHi } = labels;
  const points = bushes(spec);

  const hoverText = (state: SessionState, pair: Pair): { text: string; tone: HoverTone } => {
    const t = (template: string) => fill(template, { p: pairText(labels, pair) });
    return match(statusOf(spec, state, pair))
      .with("open", () => (railed(state.rails, pair) ? { text: t(hoverOld), tone: "old" as const } : { text: t(hoverNew), tone: "new" as const }))
      .with("young", () => ({ text: t(hoverYoung), tone: "no" as const }))
      .with("picked", () => ({ text: t(hoverPicked), tone: "no" as const }))
      .with("blocked", () => ({ text: t(hoverBlocked), tone: "no" as const }))
      .with("rock", () => ({ text: t(hoverRock), tone: "no" as const }))
      .with("ravine", () => ({ text: t(hoverRavine), tone: "no" as const }))
      .with("factory", "outside", () => ({ text: t(hoverFactory), tone: "no" as const }))
      .exhaustive();
  };

  const syncAim = (state: SessionState) => {
    const pair = state.isDone ? null : state.aim;
    const status = pair ? statusOf(spec, state, pair) : "outside";
    const isOnSlope = !!pair && pair[1] !== 0 && status !== "rock" && status !== "outside";
    const line = isOnSlope && pair ? lineOf(pair) : null;
    lines.aim(line, line ? filter(points, (candidatePair) => same(candidatePair, line)) : []);
    scene.hover.visible = !!pair && status !== "outside";
    if (pair) scene.hover.position.set(posOf(pair).x, 0.04, posOf(pair).z);
    const tag = pair && status !== "outside" ? hoverText(state, pair) : null;
    tags.showHover(pair && tag ? posOf(pair) : null, tag?.text ?? "", tag?.tone ?? "no");
  };

  const syncBounds = (state: SessionState) => {
    const order = spec.orders[state.order];
    const b = order && order.kind === "antara" && !state.isDone ? { lo: lineOf(order.lo), hi: lineOf(order.hi) } : null;
    lines.bounds(b);
    tags.showBounds(
      b && order.kind === "antara"
        ? {
            lo: lines.tagAt(b.lo, 0.5),
            hi: lines.tagAt(b.hi, 0.9),
            loText: fill(boundLo, { p: pairText(labels, order.lo) }),
            hiText: fill(boundHi, { p: pairText(labels, order.hi) }),
          }
        : null
    );
  };

  const sync = (state: SessionState) => {
    scene.rails.setRails(state.rails);
    syncAim(state);
    syncBounds(state);
  };

  /** Every frame: the bushes (picked ones as stumps, ripe tips swaying). */
  const tick = ({ picked }: SessionState, elapsed: number) => garden.looks(garden.lookOf(picked), elapsed);

  return { sync, tick };
}

export type View = ReturnType<typeof createView>;
