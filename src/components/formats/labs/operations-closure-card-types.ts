import type {
  OperationsClosureConfiguration,
  OperationsMember,
  OperationsRelationNames,
} from "@/data/schema/operations-lab";
import type { PropertiesGraphCopy } from "@/data/schema/properties-lab";

export interface OperationsClosureCardProps {
  readonly configuration: OperationsClosureConfiguration;
  readonly members: OperationsMember[];
  readonly names: OperationsRelationNames;
  readonly copy: PropertiesGraphCopy;
}
