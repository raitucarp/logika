import { type SceneArrow, type SceneTone } from "./prop-scene-kit-parts";

export interface RenderOperationPanelInput {
  title: string;
  arrows: SceneArrow[];
  stamp: string;
  tone: "gold" | "teal" | "coral";
}

export interface NodeRingsProps {
  readonly ids: string[];
  readonly ringed: string[];
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly tone: SceneTone;
  readonly progress: number;
}
