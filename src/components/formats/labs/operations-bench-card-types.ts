import type {
  OperationsBenchConfiguration,
  OperationsMember,
  OperationsRelationNames,
} from "@/data/schema/operations-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";

export type RenderEditTabInput = "s" | "r";

export interface OperationsBenchCardProps {
  readonly configuration: OperationsBenchConfiguration;
  readonly members: OperationsMember[];
  readonly names: OperationsRelationNames;
  readonly copy: PropertiesGraphCopy;
}

export type Editing = "r" | "s";
