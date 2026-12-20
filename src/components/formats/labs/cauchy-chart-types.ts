export interface EpsilonBandProps {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly isOk: boolean;
}

export interface PairMarkProps {
  readonly pair: { firstIndex: number; firstValue: number; secondIndex: number; secondValue: number } | null;
  readonly last: number;
  readonly x: (termIndex: number) => number;
  readonly y: (termValue: number) => number;
}

export interface SeriesLineProps {
  readonly values: number[];
  readonly yRaw: (termValue: number) => number;
  readonly height: number;
  readonly x: (termIndex: number) => number;
  readonly y: (termValue: number) => number;
  readonly probe: number | null;
  readonly limit: number;
  readonly color: string;
}

export interface AxisLineProps {
  readonly width: number;
  readonly y: (termValue: number) => number;
  readonly tickValue: number;
  readonly span: number;
  readonly mark: string;
}
