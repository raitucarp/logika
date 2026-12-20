import type { RelationSetRuleConfiguration, RelationSetRule } from "@/data/schema/relation-set-lab";
import { type GridCell } from "./RelationSetPairGrid";

export interface RuleReadoutProps {
  readonly configuration: RelationSetRuleConfiguration;
  readonly rule: RelationSetRule;
  readonly keys: string[];
  readonly windowSize: number;
  readonly focus: GridCell;
  readonly labels: string[];
}

export interface RelationSetRuleCardProps {
  readonly configuration: RelationSetRuleConfiguration;
}
