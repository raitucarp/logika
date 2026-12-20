export interface LedgerSpecification {
  signs: number;
  slips: number;
  forth?: readonly number[];
  back?: readonly number[];
  fallback?: number;
  lost?: readonly number[];
}

export interface SignProps {
  readonly y: number;
  readonly isLost: boolean;
}

export interface SlipProps {
  readonly y: number;
  readonly rim?: "empty" | "clash";
}

export interface ThreadProps {
  readonly y1: number;
  readonly y2: number;
  readonly isOver: boolean;
  readonly color: string;
}
