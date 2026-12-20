import type { Pair } from "./types";

export const createPair = ([x, y]: [string, string]): Pair => [x, y];

export const isSignalCountOfOne = (signalCount: number) => signalCount === 1;

export const isWantedReplyOfGivenReply = ([wantedReply, givenReply]: readonly [string | null, string | null]) =>
  wantedReply === givenReply;

export const whenWantedReplyOfGivenReply = () => "right" as const;

export const whenMissingAndString = () => "invented" as const;

export const whenStringAndMissing = () => "dark" as const;

export const otherwiseWrong = () => "wrong" as const;
