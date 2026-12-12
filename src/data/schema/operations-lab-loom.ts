/** Wording + data for the 3D loom lab of the "operasi-relasi" topic. */

import type { OpsPairPreset } from "./operations-lab";

export interface OpsLoomConfig {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  patternsLabel: string;
  patterns: OpsPairPreset[];
  modesLabel: string;
  /** Button texts (may hold inline `$…$`). */
  baseLabel: string;
  converseLabel: string;
  productRSLabel: string;
  productSRLabel: string;
  /** One note per mode (may hold inline `$…$`). */
  baseNote: string;
  converseNote: string;
  productRSNote: string;
  productSRNote: string;
  /** KaTeX names of the results, e.g. `R^{-1}`, `R \\mid S`, `S \\mid R`. */
  converseTex: string;
  productRSTex: string;
  productSRTex: string;
  pickPrompt: string;
  pickedPrefix: string;
  routesLabel: string;
  /** `{{x}}`, `{{y}}`, `{{z}}`, `{{first}}`, `{{second}}`: one route x → y → z. */
  routeTemplate: string;
  /** `{{x}}`, `{{y}}`: one flipped rope. */
  flipTemplate: string;
  noRoutes: string;
}
