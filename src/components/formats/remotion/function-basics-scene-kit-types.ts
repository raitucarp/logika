import { type SceneTone } from "./prop-scene-kit-parts";
import { type Spot } from "./function-basics-scene-kit-parts";

export type OvalIndex = 0 | 1;

export interface GrowingArrowProps {
  readonly uniqueIdentifier: string;
  readonly from: Spot;
  readonly to: Spot;
  readonly radius: number;
  readonly progress: number;
  readonly tone: SceneTone;
}
