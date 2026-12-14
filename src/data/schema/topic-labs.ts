import type {
  ExtLabConfig,
  ImportantSetsLabConfig,
  SubsetsLabConfig,
  UnionsLabConfig,
} from "./interactive-items";
import type { EquivalenceLabConfig } from "./equivalence-lab";
import type { GraphsLabConfig } from "./graphs-lab";
import type { TreesLabConfig } from "./trees-lab";
import type { OperationsLabConfig } from "./operations-lab";
import type { OrdersLabConfig } from "./orders-lab";
import type { PairsLabConfig } from "./pairs-lab";
import type { PropertiesLabConfig } from "./properties-lab";
import type { ReflectionsLabConfig } from "./reflections-lab";
import type { RelationSetLabConfig } from "./relation-set-lab";
import type { RussellLabConfig } from "./russell-lab";
import type { FunctionBasicsLabConfig } from "./function-basics-lab";
import type { FunctionKindsLabConfig } from "./function-kinds-lab";
import type { FunctionGraphsLabConfig } from "./function-graphs-lab";
import type { InversesLabConfig } from "./inverses-lab";
import type { ChainsLabConfig } from "./chains-lab";
import type { PartialLabConfig } from "./partial-lab";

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
  orders?: OrdersLabConfig;
  equivalence?: EquivalenceLabConfig;
  graphs?: GraphsLabConfig;
  trees?: TreesLabConfig;
  operations?: OperationsLabConfig;
  functionBasics?: FunctionBasicsLabConfig;
  functionKinds?: FunctionKindsLabConfig;
  functionGraphs?: FunctionGraphsLabConfig;
  inverses?: InversesLabConfig;
  chains?: ChainsLabConfig;
  partial?: PartialLabConfig;
}
