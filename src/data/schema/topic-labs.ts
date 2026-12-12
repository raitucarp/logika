import type {
  ExtLabConfig,
  ImportantSetsLabConfig,
  SubsetsLabConfig,
  UnionsLabConfig,
} from "./interactive-items";
import type { PairsLabConfig } from "./pairs-lab";
import type { PropertiesLabConfig } from "./properties-lab";
import type { ReflectionsLabConfig } from "./reflections-lab";
import type { RelationSetLabConfig } from "./relation-set-lab";
import type { RussellLabConfig } from "./russell-lab";

/** Each topic's own hands-on lab settings, keyed by the topic's lab name. */
export interface TopicLabConfigs {
  extensionality?: ExtLabConfig;
  subsets?: SubsetsLabConfig;
  importantSets?: ImportantSetsLabConfig;
  unions?: UnionsLabConfig;
  pairs?: PairsLabConfig;
  russell?: RussellLabConfig;
  reflections?: ReflectionsLabConfig;
  relationSet?: RelationSetLabConfig;
  properties?: PropertiesLabConfig;
}
