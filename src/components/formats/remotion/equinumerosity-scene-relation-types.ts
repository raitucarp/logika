import { type StageLabels } from "./stage-kit";

export interface ReflexivePanelProps {
  readonly frame: number;
  readonly guestPrefix: string;
  readonly labels: StageLabels;
}

export interface SymmetricPanelProps {
  readonly frame: number;
  readonly guestPrefix: string;
  readonly platePrefix: string;
  readonly labels: StageLabels;
}

export interface TransitivePanelProps {
  readonly frame: number;
  readonly guestPrefix: string;
  readonly platePrefix: string;
  readonly labels: StageLabels;
}
