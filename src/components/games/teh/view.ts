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
  const points = bushes(spec);

  const hoverText = (state: SessionState, p: Pair): { text: string; tone: HoverTone } => {
    const t = (template: string) => fill(template, { p: pairText(labels, p) });
    return match(statusOf(spec, state, p))
      .with("open", () => (railed(state.rails, p) ? { text: t(labels.hoverOld), tone: "old" as const } : { text: t(labels.hoverNew), tone: "new" as const }))
      .with("young", () => ({ text: t(labels.hoverYoung), tone: "no" as const }))
      .with("picked", () => ({ text: t(labels.hoverPicked), tone: "no" as const }))
      .with("blocked", () => ({ text: t(labels.hoverBlocked), tone: "no" as const }))
      .with("rock", () => ({ text: t(labels.hoverRock), tone: "no" as const }))
      .with("ravine", () => ({ text: t(labels.hoverRavine), tone: "no" as const }))
      .with("factory", "outside", () => ({ text: t(labels.hoverFactory), tone: "no" as const }))
      .exhaustive();
  };

  const syncAim = (state: SessionState) => {
    const p = state.done ? null : state.aim;
    const status = p ? statusOf(spec, state, p) : "outside";
    const onSlope = !!p && p[1] !== 0 && status !== "rock" && status !== "outside";
    const line = onSlope && p ? lineOf(p) : null;
    scene.lines.aim(line, line ? filter(points, (q) => same(q, line)) : []);
    scene.hover.visible = !!p && status !== "outside";
    if (p) scene.hover.position.set(posOf(p).x, 0.04, posOf(p).z);
    const tag = p && status !== "outside" ? hoverText(state, p) : null;
    scene.tags.showHover(p && tag ? posOf(p) : null, tag?.text ?? "", tag?.tone ?? "no");
  };

  const syncBounds = (state: SessionState) => {
    const order = spec.orders[state.order];
    const b = order && order.kind === "antara" && !state.done ? { lo: lineOf(order.lo), hi: lineOf(order.hi) } : null;
    scene.lines.bounds(b);
    scene.tags.showBounds(
      b && order.kind === "antara"
        ? {
            lo: scene.lines.tagAt(b.lo, 0.5),
            hi: scene.lines.tagAt(b.hi, 0.9),
            loText: fill(labels.boundLo, { p: pairText(labels, order.lo) }),
            hiText: fill(labels.boundHi, { p: pairText(labels, order.hi) }),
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
  const tick = (state: SessionState, elapsed: number) => scene.garden.looks(scene.garden.lookOf(state.picked), elapsed);

  return { sync, tick };
}

export type View = ReturnType<typeof createView>;
