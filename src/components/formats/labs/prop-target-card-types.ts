import type {
  PropertiesBadgeCopy,
  PropertiesGraphCopy,
  PropertiesStall,
  PropertiesTargetConfiguration,
} from "@/data/schema/properties-lab";

export interface PropTargetCardProps {
  readonly configuration: PropertiesTargetConfiguration;
  readonly stalls: PropertiesStall[];
  readonly badges: PropertiesBadgeCopy[];
  readonly copy: PropertiesGraphCopy;
}
