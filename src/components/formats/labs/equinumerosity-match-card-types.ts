import type { EquinumerosityMatchConfiguration } from "@/data/schema/equinumerosity-lab";

export interface RenderPresetButtonInput {
  id: string;
  label: string;
}

export interface EquinumerosityMatchCardProps {
  readonly configuration: EquinumerosityMatchConfiguration;
}
