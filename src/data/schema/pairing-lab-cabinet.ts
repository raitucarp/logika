/** Lab 3 · the cabinet in 3D: Mei opens drawers by code, and a drawer with inner compartments encodes ℕ³. */
export interface PairingCabinetConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  /** Rows and columns of the cabinet. */
  size: number;
  /** The largest code the code picker offers (drawers past the cabinet are reported, not opened). */
  maxCode: number;
  /** How many inner compartments (k = 0, 1, …) a drawer has in the ℕ³ mode. */
  compartments: number;
  codeLabel: string;
  stepBackLabel: string;
  stepForwardLabel: string;
  openLabel: string;
  showAllLabel: string;
  hideAllLabel: string;
  closeAllLabel: string;
  tripleOnLabel: string;
  tripleOffLabel: string;
  compartmentLabel: string;
  /** Prefix of the floating tag of the open drawer, e.g. "Laci". */
  pickedPrefix: string;
  /** Before any drawer is opened. */
  emptyLine: string;
  /** Slots `{{code}}`, `{{t}}`, `{{s}}`, `{{n}}`, `{{m}}`, `{{pair}}`, `{{herb}}`: a code read back into its drawer. */
  openLine: string;
  /** Slots `{{code}}`, `{{pair}}`, `{{size}}`: the drawer of that code lies outside this cabinet. */
  outsideLine: string;
  /** KaTeX of the code of a triple, e.g. `h(n, m, k) = g(g(n, m), k)`. */
  tripleTex: string;
  /** Slots `{{n}}`, `{{m}}`, `{{k}}`, `{{p}}`, `{{code}}`, `{{pair}}`, `{{herb}}`: the code h(n, m, k) of compartment k of drawer ⟨n, m⟩. */
  tripleLine: string;
  /** Slot `{{list}}`: the compartment codes of the open drawer. */
  tripleList: string;
}
