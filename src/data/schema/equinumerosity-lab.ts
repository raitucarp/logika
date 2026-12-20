/** Wording + data for the bespoke labs of the "sama-banyak" topic (quest "Dulang Begibung Sasak"). */

import type { EquinumerosityMatchConfiguration } from "./equinumerosity-lab-match";
import type { EquinumerosityTraysConfiguration } from "./equinumerosity-lab-trays";
import type { EquinumerosityFeastConfiguration } from "./equinumerosity-lab-feast";

export type {
  EquinumerosityCheckWords,
  EquinumerosityFinitePreset,
  EquinumerosityInfinitePreset,
  EquinumerosityItem,
  EquinumerosityLink,
  EquinumerosityMatchConfiguration,
  EquinumerosityRule,
  EquinumerosityRuleKind,
  EquinumerositySetKind,
} from "./equinumerosity-lab-match";
export type {
  EquinumerosityEnumPreset,
  EquinumerosityNatWords,
  EquinumerosityTabWords,
  EquinumerosityTrayTab,
  EquinumerosityTraysConfiguration,
  EquinumerosityUnionWords,
} from "./equinumerosity-lab-trays";
export type { EquinumerosityFeastConfiguration, EquinumerosityFeastMode } from "./equinumerosity-lab-feast";

export interface EquinumerosityLabConfiguration {
  match: EquinumerosityMatchConfiguration;
  trays: EquinumerosityTraysConfiguration;
  feast: EquinumerosityFeastConfiguration;
}
