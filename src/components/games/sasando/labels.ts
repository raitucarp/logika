import type { Shape } from "./picture-base";
import type { SignClass } from "./rules";

/**
 * Game-wide wording keys of "Setem Sasando Rote" (values live in the game
 * JSON `labels`). Placeholders in braces are filled by the code: {eps} the
 * tolerance, {l} the gate, {m} {n} turns, {a} {b} pitches, {d} a difference.
 */
export interface Labels {
  readonly hudStep: string;
  readonly hudTurns: string;
  readonly hudMistakes: string;
  readonly hudPatience: string;
  /** "," for Indonesian decimals. */
  readonly decimalMark: string;
  readonly listSep: string;
  readonly orderSep: string;
  readonly opAdd: string;
  readonly opMul: string;
  readonly rel: { readonly lt: string; readonly gt: string };
  /** The symbol of each bead shape, so the note board names tunings by shape. */
  readonly shapes: Record<Shape, string>;

  readonly plaqueTurn: string;
  readonly plaqueListen: string;
  readonly plaqueNever: string;
  readonly plaqueLock: string;
  readonly plaqueJoin: string;
  readonly plaqueAdd: string;
  readonly plaqueMul: string;
  readonly plaqueDown: string;
  readonly plaqueUp: string;
  readonly plaqueMeet: string;
  readonly signNeg: string;
  readonly signZero: string;
  readonly signPos: string;

  readonly introSettle: string;
  readonly introSettleClaim: string;
  readonly introDigits: string;
  readonly introPair: string;
  readonly introAdd: string;
  readonly introMul: string;
  readonly introSign: string;
  readonly introOrder: string;
  readonly introBisect: string;

  readonly legendEps: string;
  readonly legendGate: string;
  readonly legendNoGate: string;
  readonly legendHover: string;
  readonly legendWitness: string;
  readonly legendDigit: string;
  readonly legendDigitsDone: string;
  readonly legendStrike: string;
  readonly legendPair: string;
  readonly legendPick: string;
  readonly legendBeat: string;
  readonly legendPaired: string;
  readonly legendMix: string;
  readonly legendMixPick: string;
  readonly legendMixHover: string;
  readonly legendSign: string;
  readonly legendOrder: string;
  readonly legendOrderNone: string;
  /** Both pegs on one line: "atas ▼ {f} · bawah ▲ {g}". */
  readonly legendPegs: string;
  readonly legendMid: string;
  readonly legendMet: string;
  readonly legendSq: string;
  readonly legendTones: string;
  readonly targetLine: string;
  readonly zeroLine: string;
  readonly midLine: string;
  readonly sqSlab: string;

  readonly turnMax: string;
  readonly notHeard: string;
  readonly gateFirst: string;
  readonly gateWrong: string;
  readonly gateLate: string;
  readonly neverWrong: string;
  readonly lockNone: string;
  readonly lockHigh: string;
  readonly lockLow: string;
  readonly lockRight: string;
  readonly digitsDone: string;
  readonly alreadyDone: string;
  readonly pickBoth: string;
  readonly pairRight: string;
  readonly pairFirst: string;
  readonly pairWrong: string;
  readonly pairDone: string;
  readonly pickTwo: string;
  readonly mixWrong: string;
  readonly signRight: Record<SignClass, string>;
  readonly signWrong: Record<SignClass, string>;
  readonly signTrap: string;
  readonly signDone: string;
  readonly orderRight: string;
  readonly orderWrong: string;
  readonly orderDone: string;
  readonly downRight: string;
  readonly upRight: string;
  readonly bothMove: string;
  readonly downWrongSq: string;
  readonly upWrongSq: string;
  readonly downWrongTones: string;
  readonly upWrongTones: string;
  readonly meetEarly: string;

  readonly floatGood: string;
  readonly floatWrong: string;
  readonly floatLow: string;
  readonly floatHigh: string;
  readonly winNote: string;
  readonly loseNote: string;
}
