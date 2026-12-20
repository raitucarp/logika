import type { EquinumerosityLink } from "@/data/schema/equinumerosity-lab";
import type { MatchReport } from "./equinumerosity-links";

export interface ReadItemLengthInput {
  text: string;
}

export interface RenderItemInput {
  id: string;
  isMarked?: boolean;
  text: string;
}

export type TrayKind = "diner" | "plate" | "bowl";

export interface TrayColumn {
  readonly caption: string;
  readonly kind: TrayKind;
  readonly items: { id: string; text: string; isMarked?: boolean }[];
}

export interface TrayArrows {
  readonly from: number;
  readonly to: number;
  readonly links: EquinumerosityLink[];
  /** Colours cords that break a rule (shared target, two cords from one member) and marks members left out. */
  readonly report?: Pick<MatchReport, "missing" | "doubled" | "shared" | "idle">;
}

export interface EquinumerosityTrayDiagramProps {
  readonly columns: readonly TrayColumn[];
  readonly arrows: readonly TrayArrows[];
}
