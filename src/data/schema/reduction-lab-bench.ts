/** Which side of a map is already known to be non-enumerable (the other side is the one the argument is about). */
export type RedSide = "from" | "to";

/** The property of the map the argument leans on. */
export type RedUses = "surjective" | "injective";

/** The two bins of the direction bench. */
export type RedBinId = "proves" | "nothing";

/** Why an argument stands or falls: sound, the map lacks the property it leans on, or it runs the wrong way. */
export type RedFlaw = "sound" | "propertyFails" | "backwards";

/** One claimed argument on Wak Dolah's bench: a map between two sets, offered as a proof that one of them is non-enumerable. */
export interface RedArgument {
  id: string;
  /** Short title on the slip, e.g. "Bukti Wak Dolah". */
  title: string;
  /** Optional tag, e.g. "Soal 3". */
  tag?: string;
  /** The claim as said aloud (may hold inline `$…$`). */
  claim: string;
  /** KaTeX of the map, e.g. `g(s) = s(1)`. */
  mapTex: string;
  /** Inline domain and codomain, e.g. `$\\mathbb{B}^\\omega$` and `$\\mathbb{B}$`. */
  fromTex: string;
  toTex: string;
  uses: RedUses;
  /** Whether the map really has the property it leans on. */
  holds: boolean;
  /** The side already known to be non-enumerable; the claim is about the other side. */
  known: RedSide;
  /** The explanation shown once the slip is placed. */
  why: string;
}

/** Lab 2 · the direction bench: sort claimed arguments into "proves it" and "proves nothing". */
export interface RedBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  rulesTitle: string;
  /** KaTeX lines of the two sound shapes of a reduction. */
  rulesTex: string[];
  trayLabel: string;
  trayEmpty: string;
  bins: { id: RedBinId; label: string; note: string }[];
  dragHint: string;
  /** Prefixes of the facts of a slip. */
  fromLabel: string;
  toLabel: string;
  usesLabels: { surjective: string; injective: string };
  knownLabel: string;
  /** Slot `{{set}}`: the side the claim is about. */
  claimLabel: string;
  holdsYes: string;
  holdsNo: string;
  rightLine: string;
  wrongLine: string;
  flaws: { sound: string; propertyFails: string; backwards: string };
  /** Slots `{{right}}`, `{{placed}}`, `{{total}}`. */
  scoreLine: string;
  allRightLine: string;
  returnLabel: string;
  resetLabel: string;
  arguments: RedArgument[];
}
