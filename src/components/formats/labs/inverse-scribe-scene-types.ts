import type { TileKind } from "./inverse-strip-math";

export interface AddRowBedInput {
  kind: TileKind;
}

export interface CreateTileInput {
  labels: (string | undefined)[];
  kind: TileKind;
}
