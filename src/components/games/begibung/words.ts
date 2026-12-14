import { match } from "ts-pattern";
import { fill } from "./text";
import type { Labels, Step } from "./types";

/** Words of the rows of a step (for messages): tamu, kobokan, … */
export function wordsOf(labels: Labels, step: Step): string[] {
  return step.kind === "aturan" ? [labels.kindWord[step.rows[0].kind], labels.kindWord[step.rows[1].kind]] : step.rows.map((r) => labels.kindWord[r.kind]);
}

/** The line read when a step opens: its own call, or the general one of its kind. */
export function introOf(labels: Labels, s: Step) {
  const [wa, wb, wc] = wordsOf(labels, s);
  return (
    s.call ??
    match(s)
      .with({ kind: "pasang" }, () => fill(labels.introPasang, { wa, wb }))
      .with({ kind: "rantai" }, (r) => fill(r.chained ? labels.introChained : labels.introRantai, { wa, wb, wc }))
      .with({ kind: "aturan" }, () => labels.introAturan)
      .exhaustive()
  );
}
