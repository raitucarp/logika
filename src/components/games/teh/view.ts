import { filter } from "lodash-es";
import { match } from "ts-pattern";
import { positionOf } from "./plan";
import { statusOf } from "./play";
import { bushes, lineOf, railed } from "./rules";
import { same } from "./rules-arithmetic";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import type { HoverTone } from "./tags";
import { fill, pairText } from "./text";
import type { Labels, Pair, Specification } from "./types";

/**
 * Keeps the garden in step with the session state: picked bushes, laid
 * rails, the sight line and rings of the aimed point with its tag, the hover
 * ring, and the bound lines of a range order with their names.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { lines, tags, garden } = scene;
  const {
    hoverOld,
    hoverNew,
    hoverYoung,
    hoverPicked,
    hoverBlocked,
    hoverRock,
    hoverRavine,
    hoverFactory,
    boundLow,
    boundHigh,
  } = labels;
  const points = bushes(specification);

  const hoverText = (state: SessionState, pair: Pair): { text: string; tone: HoverTone } => {
    const describe = (template: string) => fill(template, { p: pairText(labels, pair) });
    const whenOpen = () =>
      railed(state.rails, pair)
        ? { text: describe(hoverOld), tone: "old" as const }
        : { text: describe(hoverNew), tone: "new" as const };
    const whenYoung = () => ({ text: describe(hoverYoung), tone: "no" as const });
    const whenPicked = () => ({ text: describe(hoverPicked), tone: "no" as const });
    const whenBlocked = () => ({ text: describe(hoverBlocked), tone: "no" as const });
    const whenRock = () => ({ text: describe(hoverRock), tone: "no" as const });
    const whenRavine = () => ({ text: describe(hoverRavine), tone: "no" as const });
    const whenFactoryOrOutside = () => ({ text: describe(hoverFactory), tone: "no" as const });
    return match(statusOf(specification, state, pair))
      .with("open", whenOpen)
      .with("young", whenYoung)
      .with("picked", whenPicked)
      .with("blocked", whenBlocked)
      .with("rock", whenRock)
      .with("ravine", whenRavine)
      .with("factory", "outside", whenFactoryOrOutside)
      .exhaustive();
  };

  const synchronizeAim = (state: SessionState) => {
    const pair = state.isDone ? null : state.aim;
    const status = pair ? statusOf(specification, state, pair) : "outside";
    const isOnSlope = !!pair && pair[1] !== 0 && status !== "rock" && status !== "outside";
    const line = isOnSlope && pair ? lineOf(pair) : null;
    const isPointOnLine = (candidatePair: Pair) => line !== null && same(candidatePair, line);
    lines.aim(line, filter(points, isPointOnLine));
    scene.hover.visible = !!pair && status !== "outside";
    if (pair) scene.hover.position.set(positionOf(pair).x, 0.04, positionOf(pair).z);
    const tag = pair && status !== "outside" ? hoverText(state, pair) : null;
    tags.showHover(pair && tag ? positionOf(pair) : null, tag?.text ?? "", tag?.tone ?? "no");
  };

  const synchronizeBounds = (state: SessionState) => {
    const order = specification.orders[state.order];
    const boundLines =
      order && order.kind === "antara" && !state.isDone ? { low: lineOf(order.low), high: lineOf(order.high) } : null;
    lines.bounds(boundLines);
    tags.showBounds(
      boundLines && order.kind === "antara"
        ? {
            low: lines.tagAt(boundLines.low, 0.5),
            high: lines.tagAt(boundLines.high, 0.9),
            lowText: fill(boundLow, { p: pairText(labels, order.low) }),
            highText: fill(boundHigh, { p: pairText(labels, order.high) }),
          }
        : null
    );
  };

  const synchronize = (state: SessionState) => {
    scene.rails.setRails(state.rails);
    synchronizeAim(state);
    synchronizeBounds(state);
  };

  /** Every frame: the bushes (picked ones as stumps, ripe tips swaying). */
  const tick = ({ picked }: SessionState, elapsed: number) => garden.looks(garden.lookOf(picked), elapsed);

  return { synchronize, tick };
}

export type View = ReturnType<typeof createView>;
