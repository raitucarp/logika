import { match } from "ts-pattern";
import { constant, filter } from "lodash-es";
import type { Camera } from "./camera-math";

export type Point = { x: number; y: number };

export type GestureMode = "idle" | "pending" | "drag" | "pinch";

/** Everything one pan or pinch gesture remembers between pointer events. */
export interface GestureState {
  readonly mode: GestureMode;
  readonly origin: { readonly at: Point; readonly camera: Camera };
  readonly pinch: { readonly gap: number; readonly centre: Point; readonly camera: Camera };
  readonly velocity: Point;
  readonly last: Point & { readonly age: number };
  readonly dragged: boolean;
}

/** A gesture's memory, held like a React ref so pointer events can replace it whole. */
export interface GestureCell {
  current: GestureState;
}

export const DRAG_START_PIXELS = 6;

export const distance = (firstPoint: Point, secondPoint: Point) =>
  Math.hypot(firstPoint.x - secondPoint.x, firstPoint.y - secondPoint.y);

export const mid = (firstPoint: Point, secondPoint: Point) => ({
  x: (firstPoint.x + secondPoint.x) / 2,
  y: (firstPoint.y + secondPoint.y) / 2,
});

export const createGestureState = (camera: Camera): GestureState => ({
  mode: "idle",
  origin: { at: { x: 0, y: 0 }, camera },
  pinch: { gap: 1, centre: { x: 0, y: 0 }, camera },
  velocity: { x: 0, y: 0 },
  last: { x: 0, y: 0, age: 0 },
  dragged: false,
});

/** After a pointer lifts, the fingers still down decide what the gesture becomes. */
export const modeForPointerCount = (pointerCount: number): GestureMode =>
  match(pointerCount)
    .with(0, constant<GestureMode>("idle"))
    .with(1, constant<GestureMode>("drag"))
    .otherwise(constant<GestureMode>("pinch"));

/** Blends the newest pointer speed into the running one, so a flick keeps its direction. */
export const blendVelocity = (gesture: GestureState, at: Point, now: number): Point => {
  const deltaTime = Math.max(1, now - gesture.last.age);
  return {
    x: gesture.velocity.x * 0.25 + ((at.x - gesture.last.x) / deltaTime) * 0.75,
    y: gesture.velocity.y * 0.25 + ((at.y - gesture.last.y) / deltaTime) * 0.75,
  };
};

/** The pointers held down, by id: a ref-like cell whose map is replaced whole on every change. */
export interface PointerCell {
  current: ReadonlyMap<number, Point>;
}
type HeldPointer = [number, Point];

export const withPointer = (held: ReadonlyMap<number, Point>, pointerId: number, at: Point) =>
  new Map([...held, [pointerId, at]]);

export const withoutPointer = (held: ReadonlyMap<number, Point>, pointerId: number) => {
  const isOtherPointer = ([heldId]: HeldPointer) => heldId !== pointerId;
  return new Map(filter([...held], isOtherPointer));
};
