export type Rim = "empty" | "shared";

export interface MaterialProps {
  readonly x: number;
  readonly rim?: Rim;
}

export interface DancerProps {
  readonly x: number;
  readonly lean?: number;
}

export interface RowProps {
  readonly slotCount: number;
  readonly to: readonly number[];
  readonly isPerfect?: boolean;
}
