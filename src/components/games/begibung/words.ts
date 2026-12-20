import { match } from "ts-pattern";
import { fill } from "./text";
import type { Labels, Step, Row, RantaiStep } from "./types";
import { constant } from "lodash-es";

/** Words of the rows of a step (for messages): tamu, kobokan, … */
export function wordsOf(labels: Labels, step: Step): [string, string, ...string[]] {
  const { kindWord } = labels;
  if (step.kind === "aturan") return [kindWord[step.rows[0].kind], kindWord[step.rows[1].kind]];
  const readRowWord = ({ kind }: Row) => kindWord[kind];
  const [top, middle, ...rest] = step.rows.map(readRowWord);
  return [top, middle, ...rest];
}

/** The line read when a step opens: its own call, or the general one of its kind. */
export function introOf(labels: Labels, step: Step) {
  const { introPasang, introChained, introRantai, introAturan } = labels;
  const [firstWord, secondWord, thirdWord] = wordsOf(labels, step);
  const whenPasang = () => fill(introPasang, { wa: firstWord, wb: secondWord });
  const whenRantai = ({ chained }: RantaiStep) =>
    fill(chained ? introChained : introRantai, { wa: firstWord, wb: secondWord, wc: thirdWord });
  return (
    step.call ??
    match(step)
      .with({ kind: "pasang" }, whenPasang)
      .with({ kind: "rantai" }, whenRantai)
      .with({ kind: "aturan" }, constant(introAturan))
      .exhaustive()
  );
}
