export interface FloodWaterBodyProps {
  readonly x: number;
  readonly surfaceY: number;
  readonly footY: number;
}

export interface FloodWaterSurfaceProps {
  readonly x: number;
  readonly surfaceY: number;
}

export interface FloodRibbonProps {
  readonly x: number;
  readonly y: number;
  readonly labelY?: number;
  readonly text: string;
  readonly tone: string;
  readonly opacity?: number;
}
