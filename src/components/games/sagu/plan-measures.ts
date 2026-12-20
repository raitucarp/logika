/**
 * Parts of an arrangement: the grid of stations behind the walkway and the
 * walkway's ends (jetty, Ondofolo's house, serving pots). Signs stand
 * above the roofs, or hang on the hut walls so the rows can stand closer;
 * on small canvases kitchen stations may show their names only (their
 * notes still tell what they take and give). Points are screen offsets of what must stay
 * in view.
 */
export type Measure = (text: string, size: number) => number;

export interface Spot {
  readonly x: number;
  readonly z: number;
}

export interface Point {
  readonly screenX: number;
  readonly screenY: number;
}
