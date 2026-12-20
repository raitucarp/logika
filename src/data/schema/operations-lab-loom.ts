/** Wording + data for the 3D loom lab of the "operasi-relasi" topic. */

import type { OperationsPairPreset } from "./operations-lab";

export interface OperationsLoomConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  patternsLabel: string;
  patterns: OperationsPairPreset[];
  modesLabel: string;
  /** Button texts (may hold inline `$…$`). */
  baseLabel: string;
  converseLabel: string;
  productFirstSecondLabel: string;
  productSecondFirstLabel: string;
  /** One note per mode (may hold inline `$…$`). */
  baseNote: string;
  converseNote: string;
  productFirstSecondNote: string;
  productSecondFirstNote: string;
  /** KaTeX names of the results, e.g. `R^{-1}`, `R \\mid S`, `S \\mid R`. */
  converseTex: string;
  productFirstSecondTex: string;
  productSecondFirstTex: string;
  pickPrompt: string;
  pickedPrefix: string;
  routesLabel: string;
  /** `{{x}}`, `{{y}}`, `{{z}}`, `{{first}}`, `{{second}}`: one route x → y → z. */
  routeTemplate: string;
  /** `{{x}}`, `{{y}}`: one flipped rope. */
  flipTemplate: string;
  noRoutes: string;
}
