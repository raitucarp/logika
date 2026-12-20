import { type KerinciPair } from "@/components/assembly3d/sculpt-kerinci-example";

export type Index = 0 | 1 | 2 | 3;

export interface TextProps {
  readonly x: number;
  readonly y: number;
  readonly content: string;
  readonly color?: string;
  readonly size?: number;
}

export interface GlassProps {
  readonly x: number;
  readonly y: number;
  readonly pair: KerinciPair;
}

export interface RackProps {
  readonly x: number;
  readonly members: KerinciPair[];
}
