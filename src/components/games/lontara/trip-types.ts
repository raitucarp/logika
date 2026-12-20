import * as THREE from "three";

export type Resolve = (value: void | PromiseLike<void>) => void;

/**
 * The test made visible: a bead leaves every sign (or spelling), runs down
 * its f ribbon (or along its g thread), then back along the other line. A
 * sign that comes home hops; a bead that lands somewhere else (or finds no
 * entry) stops with a red mark. Left trips (g(f(x)) = x) run before right
 * trips (f(g(y)) = y) when a letter asks for both.
 */
type Curve = THREE.Curve<THREE.Vector3>;

export interface Traveller {
  readonly legs: Curve[];
  /** Where it should land (for the hop or the red mark). */
  readonly land: () => void;
}

export type AliveFunction = () => boolean;

export type PositionKind = "sign" | "card";
