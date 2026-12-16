import type { Shape } from "./picture-base";
import type { SignClass } from "./rules";

/**
 * Game-wide wording keys of "Setem Sasando Rote" (values live in the game
 * JSON `labels`). Placeholders in braces are filled by the code: {eps} the
 * tolerance, {l} the gate, {m} {n} turns, {a} {b} pitches, {d} a difference.
 */
export interface Labels {
  hudStep: string;
  hudTurns: string;
  hudMistakes: string;
  hudPatience: string;
  /** "," for Indonesian decimals. */
  decimalMark: string;
  listSep: string;
  orderSep: string;
  opAdd: string;
  opMul: string;
  rel: { lt: string; gt: string };
  /** The symbol of each bead shape, so the note board names tunings by shape. */
  shapes: Record<Shape, string>;

  plaqueTurn: string;
  plaqueListen: string;
  plaqueNever: string;
  plaqueLock: string;
  plaqueJoin: string;
  plaqueAdd: string;
  plaqueMul: string;
  plaqueDown: string;
  plaqueUp: string;
  plaqueMeet: string;
  signNeg: string;
  signZero: string;
  signPos: string;

  introSettle: string;
  introSettleClaim: string;
  introDigits: string;
  introPair: string;
  introAdd: string;
  introMul: string;
  introSign: string;
  introOrder: string;
  introBisect: string;

  legendEps: string;
  legendGate: string;
  legendNoGate: string;
  legendHover: string;
  legendWitness: string;
  legendDigit: string;
  legendDigitsDone: string;
  legendStrike: string;
  legendPair: string;
  legendPick: string;
  legendBeat: string;
  legendPaired: string;
  legendMix: string;
  legendMixPick: string;
  legendMixHover: string;
  legendSign: string;
  legendOrder: string;
  legendOrderNone: string;
  /** Both pegs on one line: "atas ▼ {f} · bawah ▲ {g}". */
  legendPegs: string;
  legendMid: string;
  legendMet: string;
  legendSq: string;
  legendTones: string;
  targetLine: string;
  zeroLine: string;
  midLine: string;
  sqSlab: string;

  turnMax: string;
  notHeard: string;
  gateFirst: string;
  gateWrong: string;
  gateLate: string;
  neverWrong: string;
  lockNone: string;
  lockHigh: string;
  lockLow: string;
  lockRight: string;
  digitsDone: string;
  alreadyDone: string;
  pickBoth: string;
  pairRight: string;
  pairFirst: string;
  pairWrong: string;
  pairDone: string;
  pickTwo: string;
  mixWrong: string;
  signRight: Record<SignClass, string>;
  signWrong: Record<SignClass, string>;
  signTrap: string;
  signDone: string;
  orderRight: string;
  orderWrong: string;
  orderDone: string;
  downRight: string;
  upRight: string;
  bothMove: string;
  downWrongSq: string;
  upWrongSq: string;
  downWrongTones: string;
  upWrongTones: string;
  meetEarly: string;

  floatGood: string;
  floatWrong: string;
  floatLow: string;
  floatHigh: string;
  winNote: string;
  loseNote: string;
}
