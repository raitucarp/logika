import type { SchroederBernsteinNames, SchroederBernsteinPairPreset } from "@/data/schema/schroder-lab";
import type { SchroederBernsteinPlannerConfiguration } from "@/data/schema/schroder-lab-planner";
import { useSchroederBernsteinPlanner } from "./use-schroeder-bernstein-planner";

export interface CrossingStripsProps {
  readonly pair: SchroederBernsteinPairPreset;
  readonly names: SchroederBernsteinNames;
  readonly configuration: SchroederBernsteinPlannerConfiguration;
  readonly isSmall: boolean;
  readonly plan: ReturnType<typeof useSchroederBernsteinPlanner>;
}

export interface RulePickersProps {
  readonly pair: SchroederBernsteinPairPreset;
  readonly plan: ReturnType<typeof useSchroederBernsteinPlanner>;
  readonly isSmall: boolean;
  readonly configuration: SchroederBernsteinPlannerConfiguration;
}

export interface SchroederBernsteinPlannerCardProps {
  readonly configuration: SchroederBernsteinPlannerConfiguration;
  readonly names: SchroederBernsteinNames;
}
