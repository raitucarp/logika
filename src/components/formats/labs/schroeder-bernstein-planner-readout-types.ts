import type {
  SchroederBernsteinNames,
  SchroederBernsteinPairPreset,
  SchroederBernsteinRuleOption,
} from "@/data/schema/schroder-lab";
import type { SchroederBernsteinPlannerConfiguration } from "@/data/schema/schroder-lab-planner";
import { type SchroederBernsteinCrossingView } from "./schroeder-bernstein-plan";

export interface SchroederBernsteinPlannerReadoutProps {
  readonly configuration: SchroederBernsteinPlannerConfiguration;
  readonly names: SchroederBernsteinNames;
  readonly pair: SchroederBernsteinPairPreset;
  readonly forwardOption: SchroederBernsteinRuleOption;
  readonly backwardOption: SchroederBernsteinRuleOption;
  readonly forwardView: SchroederBernsteinCrossingView;
  readonly backwardView: SchroederBernsteinCrossingView;
  readonly isSmall: boolean;
}

export interface MapLineProps {
  readonly configuration: SchroederBernsteinPlannerConfiguration;
  readonly name: string;
  readonly view: SchroederBernsteinCrossingView;
  readonly why: string;
}

export interface HarbourLineProps {
  readonly configuration: SchroederBernsteinPlannerConfiguration;
  readonly harbour: string;
  readonly view: SchroederBernsteinCrossingView;
}
