import type { PairingAlternativeRange } from "./pairing-alt-lab";

/** Lab 2 · splitting in two: read a seat or code back by halving until odd, and encode a rower back with h. */
export interface PairingAlternativeSplitConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  decodeLabel: string;
  encodeLabel: string;
  /** The decoder asks for a seat (from 1) or for a code (from 0). */
  seatInputLabel: string;
  codeInputLabel: string;
  seatSwitchLabel: string;
  codeSwitchLabel: string;
  /** Seats the decoder offers (codes are these minus one). */
  seat: PairingAlternativeRange;
  /** Clans and rowers the encoder offers. */
  clan: PairingAlternativeRange;
  rower: PairingAlternativeRange;
  clanLabel: string;
  rowerLabel: string;
  stepBackLabel: string;
  stepForwardLabel: string;
  chainLabel: string;
  tallyLabel: string;
  /** Slots `{{code}}`, `{{seat}}`: a code is a seat minus one. */
  codeSeatLine: string;
  /** Slots `{{seat}}`: an odd seat needs no halving at all. */
  oddStep: string;
  /** Slots `{{seat}}`, `{{chain}}`, `{{n}}`, `{{odd}}`: the halvings. */
  splitStep: string;
  /** Slots `{{n}}`, `{{odd}}`, `{{m}}`, `{{pair}}`: the clan is the number of halvings, the odd end gives m. */
  readStep: string;
  /** Slots `{{n}}`, `{{m}}`, `{{pow}}`, `{{odd}}`, `{{seat}}`, `{{code}}`: encoding back with h. */
  backStep: string;
  /** Slots `{{n}}`, `{{pow}}`: the clan gives the factor 2ⁿ. */
  powerStep: string;
  /** Slots `{{m}}`, `{{odd}}`: rower m gives the odd number 2m + 1. */
  oddFactorStep: string;
  /** Slots `{{pow}}`, `{{odd}}`, `{{seat}}`, `{{code}}`, `{{pair}}`: seat and code. */
  seatStep: string;
  /** Slots `{{n}}`, `{{m}}`, `{{zig}}`, `{{code}}`: the zig-zag code of the previous topic for the same pair. */
  compareStep: string;
  /** KaTeX of the zig-zag code, e.g. `g(n, m) = \\frac{(n+m+1)(n+m)}{2} + n`. */
  zigzagTex: string;
}
