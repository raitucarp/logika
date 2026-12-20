/** Wording + data for the 3D batik-frame lab of the "fungsi-sebagai-relasi" topic. */

import type { FunctionGraphClothPreset } from "./function-graphs-lab";

export interface FunctionGraphFrameConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  patternsLabel: string;
  patterns: FunctionGraphClothPreset[];
  lightOnLabel: string;
  lightOffLabel: string;
  /** Note while the lamp is off / on (may hold `$…$`). */
  darkNote: string;
  lightNote: string;
  columnsLabel: string;
  /** Slots `{{x}}`, `{{name}}`, `{{n}}`: column x lets light through n wax dots. */
  columnTemplate: string;
  oneTag: string;
  noneTag: string;
  manyTag: string;
  verdictYes: string;
  verdictNo: string;
  /** Prefix of the floating tag naming the last cell waxed or lifted. */
  pickedPrefix: string;
}
