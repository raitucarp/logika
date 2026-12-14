/** Wording + data for the bespoke labs of the "sama-banyak" topic (quest "Dulang Begibung Sasak"). */

import type { EquMatchConfig } from "./equinumerosity-lab-match";
import type { EquTraysConfig } from "./equinumerosity-lab-trays";
import type { EquFeastConfig } from "./equinumerosity-lab-feast";

export type {
  EquCheckWords,
  EquFinitePreset,
  EquInfinitePreset,
  EquItem,
  EquLink,
  EquMatchConfig,
  EquRule,
  EquRuleKind,
  EquSetKind,
} from "./equinumerosity-lab-match";
export type { EquEnumPreset, EquNatWords, EquTabWords, EquTrayTab, EquTraysConfig, EquUnionWords } from "./equinumerosity-lab-trays";
export type { EquFeastConfig, EquFeastMode } from "./equinumerosity-lab-feast";

export interface EquinumerosityLabConfig {
  match: EquMatchConfig;
  trays: EquTraysConfig;
  feast: EquFeastConfig;
}
