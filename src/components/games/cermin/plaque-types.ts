export type Status = "none" | "ok" | "bad";

/** A table row: text height, where the line starts (right of the plate's left edge, `lineDown` below it), its widest room. */
export interface Row {
  readonly height: number;
  readonly lineAt: number;
  readonly lineDown: number;
  readonly lineMax: number;
}

export interface PlaqueMode {
  row: Row | null;
  badge: number;
  lift: number;
  isSelected: boolean;
}
