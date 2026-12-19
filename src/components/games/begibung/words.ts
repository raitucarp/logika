import { match } from "ts-pattern";
import { fill } from "./text";
import type { Labels, Step } from "./types";

/** Words of the rows of a step (for messages): tamu, kobokan, … */
export function wordsOf(labels: Labels, step: Step): [string, string, ...string[]] {
  const { kindWord } = labels;
  if (step.kind === "aturan") return [kindWord[step.rows[0].kind], kindWord[step.rows[1].kind]];
  const [top, middle, ...rest] = step.rows.map(({ kind }) => kindWord[kind]);
  return [top, middle, ...rest];
}

/** The line read when a step opens: its own call, or the general one of its kind. */
export function introOf(labels: Labels, step: Step) {
  const { introPasang, introChained, introRantai, introAturan } = labels;
  const [wa, wb, wc] = wordsOf(labels, step);
  return (
    step.call ??
    match(step)
      .with({ kind: "pasang" }, () => fill(introPasang, { wa, wb }))
      .with({ kind: "rantai" }, ({ chained }) => fill(chained ? introChained : introRantai, { wa, wb, wc }))
      .with({ kind: "aturan" }, () => introAturan)
      .exhaustive()
  );
}
