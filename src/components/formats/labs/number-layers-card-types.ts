import type { ImportantSetsLabConfiguration } from "@/data/topic-schema";
import type { ImportantSetsSample } from "@/data/schema/set-lab-configurations";

export interface Ring {
  id: "isNatural" | "isInteger" | "isRational" | "isReal";
}

export interface RenderRingTileInput {
  id: "isNatural" | "isInteger" | "isRational" | "isReal";
  symbol: string;
}

export interface RingPictureProps {
  readonly pickedNumber: ImportantSetsSample;
  readonly configuration: ImportantSetsLabConfiguration;
}

export type RingByIdId = "isNatural" | "isInteger" | "isRational" | "isReal";

export interface NumberLayersCardProps {
  readonly configuration: ImportantSetsLabConfiguration;
}
