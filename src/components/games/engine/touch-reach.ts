import { filter, inRange, map, range } from "lodash-es";

/**
 * The touch floor of the old-engine boards. Their text-led framing leaves many
 * targets 19–25 CSS px tall on a 375 px phone, under the 44 px a fingertip
 * needs. A finger that lands on nothing pickable may still take a small target
 * within half of that floor, so a lone small target answers in a 44 px span.
 * Quiz answers sit close together, though, and a child must never be marked
 * wrong for an answer they did not choose: when the finger lands between two
 * targets the floor takes neither (`reach-choice.ts`). A mouse keeps exact
 * picking.
 */

/** The span a fingertip needs, in CSS px; targets drawn at least this small-side are left to exact picking. */
export const TOUCH_FLOOR_PIXELS = 44;

/** How far from a target a finger may land and still take it. */
export const TOUCH_REACH_PIXELS = TOUCH_FLOOR_PIXELS / 2;

/** Rings searched outward from the finger, 5.5 px apart. */
const RING_COUNT = 4;

/** Points per ring: 16 leave under 9 px between neighbours on the outer ring; the thinnest hit tubes are 10 px. */
const POINTS_PER_RING = 16;

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

/** A point around the finger and the ring it lies on, nearest ring 0. */
export interface RingPoint extends ScreenPoint {
  readonly ringIndex: number;
}

/** The canvas rectangle in CSS px; a `DOMRect` fits. */
export interface CanvasBounds {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export const RING_INDICES: readonly number[] = range(RING_COUNT);

const ringPointsAround = (tap: ScreenPoint, ringIndex: number): readonly RingPoint[] => {
  const radius = (TOUCH_REACH_PIXELS * (ringIndex + 1)) / RING_COUNT;
  // Every other ring turns half a step, so the rings do not line up along the same spokes.
  const turn = (ringIndex % 2) * (Math.PI / POINTS_PER_RING);
  const pointOnRing = (pointIndex: number): RingPoint => {
    const angle = turn + (pointIndex * 2 * Math.PI) / POINTS_PER_RING;
    return { x: tap.x + radius * Math.cos(angle), y: tap.y + radius * Math.sin(angle), ringIndex };
  };
  return map(range(POINTS_PER_RING), pointOnRing);
};

/**
 * The points of one ring that fall on the canvas. A finger near the edge has
 * part of its rings off the board; those points would read whatever lies past
 * the edge of the picture, so they are dropped.
 */
export function ringPointsInside(tap: ScreenPoint, ringIndex: number, bounds: CanvasBounds): readonly RingPoint[] {
  const { left, top, width, height } = bounds;
  const isOnCanvas = ({ x, y }: RingPoint) => inRange(x, left, left + width) && inRange(y, top, top + height);
  return filter(ringPointsAround(tap, ringIndex), isOnCanvas);
}

/** Pointers that get the touch floor: a finger or a pen. A mouse aims exactly, so it keeps exact picking. */
const isCoarsePointer = (pointerType: string) => pointerType !== "mouse";

/** Remembers whether the last pointer on the canvas was coarse; `release` stops listening. */
export function watchPointerKind(canvas: HTMLCanvasElement) {
  const lastPointer = { current: { isCoarse: false } };
  const listening = new AbortController();
  const rememberPointer = ({ pointerType }: PointerEvent) => {
    lastPointer.current = { isCoarse: isCoarsePointer(pointerType) };
  };
  // The board hands the canvas pointer to the game from its host; these listeners
  // on the canvas itself run first, so the kind is known before the game picks.
  const options: AddEventListenerOptions = { passive: true, signal: listening.signal };
  canvas.addEventListener("pointerdown", rememberPointer, options);
  canvas.addEventListener("pointermove", rememberPointer, options);
  const isCoarse = () => lastPointer.current.isCoarse;
  const release = () => listening.abort();
  return { isCoarse, release };
}
