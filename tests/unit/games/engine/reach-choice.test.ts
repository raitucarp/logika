import { describe, expect, it } from "vitest";
import { every, find, flatMap, inRange, keyBy, map } from "lodash-es";
import { chooseReachedTarget, firstMetRing, type RingHit } from "@/components/games/engine/reach-choice";
import {
  RING_INDICES,
  TOUCH_FLOOR_PIXELS,
  ringPointsInside,
  type CanvasBounds,
  type RingPoint,
  type ScreenPoint,
} from "@/components/games/engine/touch-reach";

/** The board on a 375 px phone. */
const BOARD: CanvasBounds = { left: 0, top: 0, width: 343, height: 514.5 };

/** A target as drawn on the canvas, in CSS px. */
interface ScreenRectangle {
  readonly id: string;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

const rowTarget = (id: string, left: number, right: number): ScreenRectangle => ({
  id,
  left,
  right,
  top: 190,
  bottom: 210,
});

/** What every ring point inside the board meets, as the picker would gather it. */
const ringHitsAround = (tap: ScreenPoint, rectangles: readonly ScreenRectangle[]): RingHit[] => {
  const hitAt = (point: RingPoint): RingHit => {
    const containsPoint = ({ left, right, top, bottom }: ScreenRectangle) =>
      point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
    return { ringIndex: point.ringIndex, targetId: find(rectangles, containsPoint)?.id ?? null };
  };
  const pointsOfRing = (ringIndex: number) => ringPointsInside(tap, ringIndex, BOARD);
  return map(flatMap(RING_INDICES, pointsOfRing), hitAt);
};

/** Small means under the touch floor on the smaller side, as the picker measures it on screen. */
const smallTest = (rectangles: readonly ScreenRectangle[]) => {
  const rectanglesById = keyBy(rectangles, "id");
  const isSmall = (targetId: string) => {
    const { left, right, top, bottom } = rectanglesById[targetId];
    return Math.min(right - left, bottom - top) < TOUCH_FLOOR_PIXELS;
  };
  return isSmall;
};

const choose = (tap: ScreenPoint, rectangles: readonly ScreenRectangle[]) =>
  chooseReachedTarget(ringHitsAround(tap, rectangles), smallTest(rectangles));

describe("touch floor choice", () => {
  it("takes nothing for a tap exactly in the gap between two answers", () => {
    const answers = [rowTarget("left", 140, 165), rowTarget("right", 178, 203)];
    expect(choose({ x: 171.5, y: 200 }, answers)).toBeNull();
  });

  it("takes a lone small target the finger just missed", () => {
    expect(choose({ x: 175, y: 200 }, [rowTarget("alone", 140, 165)])).toBe("alone");
  });

  it("takes the nearer of two targets when it is two or more rings nearer", () => {
    const answers = [rowTarget("near", 140, 165), rowTarget("far", 186, 200)];
    expect(choose({ x: 168, y: 200 }, answers)).toBe("near");
  });

  it("takes nothing when the second target is only one ring further", () => {
    const answers = [rowTarget("near", 140, 165), rowTarget("close", 178, 200)];
    expect(choose({ x: 168, y: 200 }, answers)).toBeNull();
  });

  it("leaves a large target to exact picking", () => {
    const large: ScreenRectangle = { id: "large", left: 40, right: 140, top: 150, bottom: 250 };
    expect(choose({ x: 150, y: 200 }, [large])).toBeNull();
  });

  it("takes nothing when no ring meets a target", () => {
    const hits = ringHitsAround({ x: 300, y: 400 }, [rowTarget("far away", 10, 30)]);
    expect(firstMetRing(hits)).toBeNull();
    expect(chooseReachedTarget(hits, smallTest([]))).toBeNull();
  });
});

describe("rings at the edge of the board", () => {
  const edgeTap: ScreenPoint = { x: 3, y: 200 };
  const isOnBoard = ({ x, y }: RingPoint) => inRange(x, 0, BOARD.width) && inRange(y, 0, BOARD.height);

  it("drop the ring points that fall off the canvas", () => {
    const outerRing = ringPointsInside(edgeTap, 3, BOARD);
    expect(every(outerRing, isOnBoard)).toBe(true);
    expect(outerRing.length).toBeGreaterThan(0);
    expect(outerRing.length).toBeLessThan(16);
    expect(ringPointsInside({ x: 170, y: 250 }, 3, BOARD)).toHaveLength(16);
  });

  it("still choose from the points left on the canvas", () => {
    expect(choose(edgeTap, [rowTarget("by the edge", 10, 20)])).toBe("by the edge");
  });
});
