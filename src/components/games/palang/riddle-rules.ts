import { constant, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import type { Clue } from "./types";

interface WhenJikaInput {
  first: number;
  isFirstMember: boolean;
  second: number;
  isSecondMember: boolean;
}

interface WhenSatuInput {
  first: number;
  second: number;
}

interface SelfCountClue {
  memberCount: number;
}

const countOwnMember = (isMember: boolean) => (isMember ? 1 : 0);

export const riddleHolds = (clue: Clue, diagonal: boolean[]) => {
  const whenJika = ({ first, isFirstMember, second, isSecondMember }: WhenJikaInput) =>
    diagonal[first] !== isFirstMember || diagonal[second] === isSecondMember;
  const whenSatu = ({ first, second }: WhenSatuInput) => diagonal[first] !== diagonal[second];
  const whenDiri = (selfCountClue: SelfCountClue) => sumBy(diagonal, countOwnMember) === selfCountClue.memberCount;
  return match(clue)
    .with({ kind: "jika" }, whenJika)
    .with({ kind: "satu" }, whenSatu)
    .with({ kind: "diri" }, whenDiri)
    .otherwise(constant(true));
};
