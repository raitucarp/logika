import { P, match } from "ts-pattern";
import { activeOf, clashesOf } from "./relation";
import { homeOf } from "./rules";
import { idOf, nextNews } from "./hud-items";
import { type SessionState, type Target } from "./session-types";
import { fill, lineNote, sameClasses, setOf, testimoniesOf, type Reasons } from "./text";
import type { Labels, Specification } from "./types";
import { constant } from "lodash-es";
import type { Indexed } from "./relation";

interface WhenWithFigureInput {
  figure: string;
}

interface WhenWithPlotInput {
  plot: number;
}

interface WhenWithLineInput {
  line: number;
}

interface WhenWithRopeInput {
  rope: number;
}

/**
 * Longer explanations shown when the pointer rests on something: why the
 * last council faulted a villager or a house, what a testimony or a rope
 * means, how a class can be named by any of its members, and what the
 * gate, the carpenter, the crier and the elder are for.
 */

export const targetKey = (target: Target | null) =>
  target
    ? `${target.figure ?? ""}|${target.plot ?? ""}|${target.line ?? ""}|${target.rope ?? ""}|${target.declare ?? ""}|${target.action ?? ""}`
    : "";

export function noteOf(
  specification: Specification,
  labels: Labels,
  reasons: Reasons,
  state: SessionState,
  target: Target
): string | null {
  const {
    noteWaiting,
    notePlot,
    noteHouse,
    noteSingle,
    noteRule,
    noteClashRope,
    noteCalm,
    noteTaut,
    noteDeclare,
    noteApprove,
    strictNote,
    noteElder,
    noteRoofs,
    noteGate,
    noteNews,
  } = labels;
  const { testimonies, modulus, strict } = specification;
  const isAudit = state.phase === "audit";
  const known = () => activeOf(specification, state.placed, state.struck);

  const figure = (key: string) => {
    const id = idOf(key);
    const why = state.why.get(`fig:${id}`);
    if (why || isAudit) return why ?? null;
    return homeOf(state.houses, id) < 0
      ? fill(noteWaiting, { x: id, lines: testimoniesOf(labels, known(), id) })
      : null;
  };

  const plot = (plotIndex: number) => {
    const house = state.houses[plotIndex];
    const why = state.why.get(`plot:${plotIndex}`);
    if (why || isAudit || !house) return why ?? (house ? null : notePlot);
    return house.length > 1
      ? fill(noteHouse, { same: sameClasses(labels, house), set: setOf(labels, house) })
      : fill(noteSingle, { x: house[0] });
  };

  const line = (index: number) => {
    const testimony = testimonies?.[index];
    if (!testimony) return modulus ? fill(noteRule, { n: modulus }) : null;
    const isOtherIndexOfIndex = ({ index: otherIndex }: Indexed) => otherIndex === index;
    const isClash = clashesOf(known()).some(isOtherIndexOfIndex);
    return lineNote(labels, reasons, testimony, { isStruck: state.struck.includes(index), isClash });
  };

  const rope = (index: number) => {
    const testimony = testimonies?.[index];
    if (!testimony) return null;
    const isTogether = homeOf(state.houses, testimony.first) === homeOf(state.houses, testimony.second);
    const key = match(testimony)
      .when(constant(!testimony.kin), constant(noteClashRope))
      .when(constant(isTogether), constant(noteCalm))
      .otherwise(constant(noteTaut));
    return fill(key, { a: testimony.first, b: testimony.second });
  };
  const whenWithFigure = ({ figure: figureKey }: WhenWithFigureInput) => figure(figureKey);
  const whenWithPlot = ({ plot: plotIndex }: WhenWithPlotInput) => plot(plotIndex);
  const whenWithLine = ({ line: lineIndex }: WhenWithLineInput) => line(lineIndex);
  const whenWithRope = ({ rope: ropeIndex }: WhenWithRopeInput) => rope(ropeIndex);
  const whenCheck = () =>
    state.why.get("elder") ??
    match(isAudit)
      .when(constant(isAudit), constant(noteApprove))
      .when(constant(strict), constant(strictNote))
      .otherwise(constant(noteElder));
  const whenRoofs = () => (state.phase === "declare" ? noteDeclare : fill(noteRoofs, { n: state.roofs }));
  const whenGate = () => fill(noteGate, { n: state.gate.length });
  const whenKabar = () => fill(noteNews, { n: nextNews(specification, state) ?? 0 });

  return match(target)
    .with({ figure: P.string }, whenWithFigure)
    .with({ plot: P.number }, whenWithPlot)
    .with({ line: P.number }, whenWithLine)
    .with({ rope: P.number }, whenWithRope)
    .with({ declare: P.number }, constant(noteDeclare))
    .with({ action: "check" }, whenCheck)
    .with({ action: "roofs" }, whenRoofs)
    .with({ action: "gate" }, whenGate)
    .with({ action: "kabar" }, whenKabar)
    .otherwise(constant(null));
}
