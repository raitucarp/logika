/** Which parts of the Tinta Daluang screen pass are on; see ink-effect.ts. */
export interface InkDetail {
  /** Lines where surfaces fold, not only around silhouettes; needs the normal buffer. */
  readonly hasCreases: boolean;
  readonly hasHatching: boolean;
  /** The scene is drawn on a see-through page whose edge dissolves; see paper-edge.ts. */
  readonly hasPaperEdge: boolean;
  /** Lines that boil, swell and take the colour they outline. */
  readonly hasInkLines: boolean;
  /** Fondasi C + B: one steady black line, no hatching, no fibre over surfaces; see foundation.ts. */
  readonly hasFoundation: boolean;
}
