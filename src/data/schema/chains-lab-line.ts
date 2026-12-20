/** Wording + data for the 3D sago-line lab of the "komposisi-fungsi" topic. */

/** A state the sago passes through (pith, rasped pith, starch, papeda, or a spoiled result). */
export interface ChainLineState {
  id: string;
  name: string;
  /** Colour of the lump on the 3D stage, e.g. "#e9dcc0". */
  color: string;
}

/** The station models: the rasping log with its pangkur, the frond trough for washing, the hearth with its pot. */
export type ChainLineProp = "tokok" | "peras" | "masak";

/** A station of the line: a function from the states to the states. */
export interface ChainLineStation {
  id: string;
  /** KaTeX letter, e.g. `t`. */
  letter: string;
  name: string;
  /** Which station model the 3D stage builds for it. */
  prop: ChainLineProp;
  /** Exactly one arrow per state. */
  map: { from: string; to: string }[];
}

export interface ChainLineConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  /** KaTeX name of the set of states, e.g. `S`. */
  statesTex: string;
  states: ChainLineState[];
  stations: ChainLineStation[];
  /** The state that enters the line. */
  start: string;
  /** The state Ondofolo ordered. */
  goal: string;
  startOrder: string[];
  orderLabel: string;
  /** Under the order chips: how to swap two stations. */
  swapHint: string;
  /** Slot `{{name}}`: the station picked first, waiting for its partner. */
  selectedTemplate: string;
  runLabel: string;
  resetLabel: string;
  traceLabel: string;
  /** Slots `{{station}}`, `{{from}}`, `{{to}}`: one leg of the trip. */
  legTemplate: string;
  /** Slot `{{name}}`: the line made the goal. */
  resultGoal: string;
  /** Slot `{{name}}`: the line made something else. */
  resultOther: string;
  tablesLabel: string;
  /** Every station is a function S → S, so every order is defined (may hold `$…$`). */
  definedNote: string;
  /** Slots `{{k}}`, `{{n}}`: k of the n orders give the goal. */
  countTemplate: string;
  /** Prefix of the floating tag naming the station picked on the stage. */
  pickedPrefix: string;
}
