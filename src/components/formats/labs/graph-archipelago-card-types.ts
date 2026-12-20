import type { GraphArchipelagoConfiguration, GraphEdge, GraphHarbor, GraphNetwork } from "@/data/schema/graphs-lab";

export interface RenderLaneBoxInput {
  list: GraphEdge[];
  tone: LaneTone;
  label: string;
}

export interface GraphArchipelagoCardProps {
  readonly configuration: GraphArchipelagoConfiguration;
  readonly harbors: GraphHarbor[];
}

export type LaneTone = "out" | "in" | "loop";

export interface SeaLegendProps {
  readonly configuration: GraphArchipelagoConfiguration;
}

export interface PickedReadoutProps {
  readonly vertex: string | null;
  readonly configuration: GraphArchipelagoConfiguration;
  readonly harbors: GraphHarbor[];
  readonly network: GraphNetwork;
}
