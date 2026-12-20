import type { ExtensionLabConfiguration } from "./interactive-items";
import type {
  ImportantSetsLabConfiguration,
  SubsetsLabConfiguration,
  UnionsLabConfiguration,
} from "./set-lab-configurations";
import type { EquivalenceLabConfiguration } from "./equivalence-lab";
import type { GraphsLabConfiguration } from "./graphs-lab";
import type { TreesLabConfiguration } from "./trees-lab";
import type { OperationsLabConfiguration } from "./operations-lab";
import type { OrdersLabConfiguration } from "./orders-lab";
import type { PairsLabConfiguration } from "./pairs-lab";
import type { PropertiesLabConfiguration } from "./properties-lab";
import type { ReflectionsLabConfiguration } from "./reflections-lab";
import type { RelationSetLabConfiguration } from "./relation-set-lab";
import type { RussellLabConfiguration } from "./russell-lab";
import type { FunctionBasicsLabConfiguration } from "./function-basics-lab";
import type { FunctionKindsLabConfiguration } from "./function-kinds-lab";
import type { FunctionGraphsLabConfiguration } from "./function-graphs-lab";
import type { InversesLabConfiguration } from "./inverses-lab";
import type { ChainsLabConfiguration } from "./chains-lab";
import type { PartialLabConfiguration } from "./partial-lab";
import type { EnumerationLabConfiguration } from "./enumeration-lab";
import type { ZigzagLabConfiguration } from "./zigzag-lab";
import type { PairingLabConfiguration } from "./pairing-lab";
import type { PairingAltLabConfiguration } from "./pairing-alt-lab";
import type { DiagonalLabConfiguration } from "./diagonal-lab";
import type { ReductionLabConfiguration } from "./reduction-lab";
import type { CantorLabConfiguration } from "./cantor-lab";
import type { EquinumerosityLabConfiguration } from "./equinumerosity-lab";
import type { SchroderLabConfiguration } from "./schroder-lab";
import type { IntegersLabConfiguration } from "./integers-lab";
import type { RationalsLabConfiguration } from "./rationals-lab";
import type { RealLineLabConfiguration } from "./real-line-lab";
import type { CutsLabConfiguration } from "./cuts-lab";
import type { CauchyLabConfiguration } from "./cauchy-lab";
import type { ArithmeticReflectionsLabConfiguration } from "./arithmetic-reflections-lab";
import type { OrderedFieldsLabConfiguration } from "./ordered-fields-lab";

/** Each topic's own hands-on lab settings, keyed by the topic's lab name. */
export interface TopicLabConfigs {
  extensionality?: ExtensionLabConfiguration;
  subsets?: SubsetsLabConfiguration;
  importantSets?: ImportantSetsLabConfiguration;
  unions?: UnionsLabConfiguration;
  pairs?: PairsLabConfiguration;
  russell?: RussellLabConfiguration;
  reflections?: ReflectionsLabConfiguration;
  relationSet?: RelationSetLabConfiguration;
  properties?: PropertiesLabConfiguration;
  orders?: OrdersLabConfiguration;
  equivalence?: EquivalenceLabConfiguration;
  graphs?: GraphsLabConfiguration;
  trees?: TreesLabConfiguration;
  operations?: OperationsLabConfiguration;
  functionBasics?: FunctionBasicsLabConfiguration;
  functionKinds?: FunctionKindsLabConfiguration;
  functionGraphs?: FunctionGraphsLabConfiguration;
  inverses?: InversesLabConfiguration;
  chains?: ChainsLabConfiguration;
  partial?: PartialLabConfiguration;
  enumeration?: EnumerationLabConfiguration;
  zigzag?: ZigzagLabConfiguration;
  pairing?: PairingLabConfiguration;
  pairingAlt?: PairingAltLabConfiguration;
  diagonal?: DiagonalLabConfiguration;
  reduction?: ReductionLabConfiguration;
  cantor?: CantorLabConfiguration;
  equinumerosity?: EquinumerosityLabConfiguration;
  schroder?: SchroderLabConfiguration;
  integers?: IntegersLabConfiguration;
  rationals?: RationalsLabConfiguration;
  realLine?: RealLineLabConfiguration;
  cuts?: CutsLabConfiguration;
  cauchy?: CauchyLabConfiguration;
  arithmeticReflections?: ArithmeticReflectionsLabConfiguration;
  orderedFields?: OrderedFieldsLabConfiguration;
}
