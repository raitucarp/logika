export interface RenderSeriesRowInput {
  sequence:
    | { kind: "decimals"; value?: undefined }
    | { kind: "decimalsAbove"; value?: undefined }
    | { kind: "decimalsShifted"; value: { numerator: number; denominator: number } };
  key: string;
  deltaY: number;
  color: string;
  name: string;
}

export interface GapBarsProps {
  readonly frame: number;
}
