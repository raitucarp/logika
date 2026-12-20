/** Game-wide wording keys of "Bengkel Penenun Relasi" (values live in the game JSON `labels`). */

type ToolKeys<Prefix extends string> = Record<
  `${Prefix}Balik` | `${Prefix}Sambung` | `${Prefix}Pangkas` | `${Prefix}Sorot` | `${Prefix}Gabung` | `${Prefix}Buang`,
  string
>;

export interface Labels extends ToolKeys<"tool">, ToolKeys<"note"> {
  readonly hudThreads: string;
  readonly hudOrder: string;
  readonly hudUses: string;
  readonly hudTime: string;
  readonly listJoin: string;
  readonly rackSign: string;
  readonly ferrySign: string;
  readonly benchEmpty: string;
  readonly benchSign: string;
  readonly benchSet: string;
  readonly countThreads: string;
  readonly markedSign: string;
  readonly cardTitle: string;
  readonly cardWho: string;
  readonly cardSet: string;
  readonly antarSign: string;
  readonly uraiSign: string;
  readonly toolSign: string;
  readonly toolSignShort: string;
  readonly noteSplice: string;
  readonly noteId: string;
  readonly noteSpool: string;
  readonly noteSpoolEmpty: string;
  readonly notePeg: string;
  readonly noteMarkedPeg: string;
  readonly actionIn: string;
  readonly actionOut: string;
  readonly noteAntar: string;
  readonly noteUrai: string;
  readonly noteThread: string;
  readonly noteChain: string;
  readonly doneBalik: string;
  readonly doneBalikTwice: string;
  readonly doneSambung: string;
  readonly doneSambungNone: string;
  readonly linkText: string;
  readonly donePangkas: string;
  readonly donePangkasNone: string;
  readonly cutText: string;
  readonly doneSorot: string;
  readonly doneSorotNone: string;
  readonly doneGabung: string;
  readonly doneBuang: string;
  readonly doneBuangNone: string;
  readonly donePower: string;
  readonly donePowerNone: string;
  readonly donePowerEmpty: string;
  readonly doneId: string;
  readonly doneIdNone: string;
  readonly needLoad: string;
  readonly needMarked: string;
  readonly noneMarked: string;
  readonly rackClosure: string;
  readonly loaded: string;
  readonly undone: string;
  readonly nothingUndo: string;
  readonly markedNow: string;
  readonly onSet: string;
  readonly delivered: string;
  readonly floatDone: string;
  readonly floatWrong: string;
  readonly wrongEmpty: string;
  readonly wantSet: string;
  readonly wantRelation: string;
  readonly wrongMiss: string;
  readonly wrongExtra: string;
  readonly wrongSwap: string;
  readonly wrongNotation: string;
  readonly wrongNeedId: string;
  readonly wrongChain: string;
  readonly orderIntro: string;
  readonly winNote: string;
  readonly loseThreads: string;
  readonly loseEmpty: string;
  readonly loseTime: string;
}
