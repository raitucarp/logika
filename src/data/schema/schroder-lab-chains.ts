/** Names of the four kinds of chain a boat can lie on, when its line of berthings is followed back across the strait. */
export interface SchroederBernsteinChainKindLabels {
  /** The line back stops at a Ternate boat no Tidore boat berths on. */
  startTernate: string;
  /** The line back stops at a Tidore boat no Ternate boat berths on. */
  startTidore: string;
  /** The line comes back round to where it began. */
  cycle: string;
  /** The line goes back forever without a first boat. */
  endless: string;
}

/**
 * Lab 2 (optional, beyond the source) · "jalur bolak-balik": follow each boat's line back and forth across the
 * strait, sort the lines into four kinds, and build one berthing h that fills every berth exactly once.
 */
export interface SchroederBernsteinChainsConfiguration {
  eyebrow: string;
  /** Tag saying plainly that this lab goes beyond the text it follows. */
  beyondTag: string;
  title: string;
  hint: string;
  startRoute: string;
  routesLabel: string;
  /** Slots `{{name}}` (island), `{{set}}` (KaTeX set): caption of a harbour row. */
  rowCaption: string;
  /** How many steps back a line is followed before it is called endless (the routes are chosen so this is exact). */
  depth: number;
  kinds: SchroederBernsteinChainKindLabels;
  /** One-line rule of h (inline `$…$`). */
  ruleLine: string;
  pickHint: string;
  /** Slots `{{boat}}`, `{{kind}}`: the picked boat's line. */
  chainLine: string;
  /** Slot `{{path}}`: the line back to its start (or as far as it is followed). */
  pathLine: string;
  /** Mark that the line was followed further back than shown. */
  pathMore: string;
  /** Slots `{{a}}`, `{{b}}`: h of a Ternate boat in view, made from f. */
  viaForward: string;
  /** Slots `{{a}}`, `{{b}}`: h of a Ternate boat in view, made from g backwards. */
  viaBackward: string;
  berthingTitle: string;
  /** Slot `{{count}}`: every Tidore berth in view gets exactly one Ternate boat under h. */
  checkLine: string;
  /** Slot `{{list}}`: berths in view that h fills with a boat from beyond the view. */
  checkBeyond: string;
  /** Why this is only the idea of a proof, and where the source stands. */
  caveat: string;
}
