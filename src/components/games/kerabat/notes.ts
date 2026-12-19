import { P, match } from "ts-pattern";
import { activeOf, clashesOf } from "./relation";
import { homeOf } from "./rules";
import { idOf, nextNews, type SessionState, type Target } from "./state";
import { fill, lineNote, sameClasses, setOf, testimoniesOf, type Reasons } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Longer explanations shown when the pointer rests on something: why the
 * last council faulted a villager or a house, what a testimony or a rope
 * means, how a class can be named by any of its members, and what the
 * gate, the carpenter, the crier and the elder are for.
 */

export const targetKey = (target: Target | null) => (target ? `${target.fig ?? ""}|${target.plot ?? ""}|${target.line ?? ""}|${target.rope ?? ""}|${target.declare ?? ""}|${target.action ?? ""}` : "");

export function noteOf(spec: Spec, labels: Labels, reasons: Reasons, state: SessionState, target: Target): string | null {
  const { noteWaiting, notePlot, noteHouse, noteSingle, noteRule, noteClashRope, noteCalm, noteTaut, noteDeclare, noteApprove, strictNote, noteElder, noteRoofs, noteGate, noteNews } = labels;
  const { testimonies, modulus, strict } = spec;
  const isAudit = state.phase === "audit";
  const known = () => activeOf(spec, state.placed, state.struck);

  const fig = (key: string) => {
    const id = idOf(key);
    const why = state.why.get(`fig:${id}`);
    if (why || isAudit) return why ?? null;
    return homeOf(state.houses, id) < 0 ? fill(noteWaiting, { x: id, lines: testimoniesOf(labels, known(), id) }) : null;
  };

  const plot = (p: number) => {
    const house = state.houses[p];
    const why = state.why.get(`plot:${p}`);
    if (why || isAudit || !house) return why ?? (house ? null : notePlot);
    return house.length > 1 ? fill(noteHouse, { same: sameClasses(labels, house), set: setOf(labels, house) }) : fill(noteSingle, { x: house[0] });
  };

  const line = (index: number) => {
    const testimony = testimonies?.[index];
    if (!testimony) return modulus ? fill(noteRule, { n: modulus }) : null;
    const isClash = clashesOf(known()).some(({ i }) => i === index);
    return lineNote(labels, reasons, testimony, { isStruck: state.struck.includes(index), isClash });
  };

  const rope = (index: number) => {
    const testimony = testimonies?.[index];
    if (!testimony) return null;
    const isTogether = homeOf(state.houses, testimony.a) === homeOf(state.houses, testimony.b);
    const key = match(testimony)
      .when(() => !testimony.kin, () => noteClashRope)
      .when(() => isTogether, () => noteCalm)
      .otherwise(() => noteTaut);
    return fill(key, { a: testimony.a, b: testimony.b });
  };

  return match(target)
    .with({ fig: P.string }, ({ fig: f }) => fig(f))
    .with({ plot: P.number }, ({ plot: p }) => plot(p))
    .with({ line: P.number }, ({ line: l }) => line(l))
    .with({ rope: P.number }, ({ rope: r }) => rope(r))
    .with({ declare: P.number }, () => noteDeclare)
    .with({ action: "check" }, () => state.why.get("elder") ?? match(isAudit)
      .when(() => isAudit, () => noteApprove)
      .when(() => strict, () => strictNote)
      .otherwise(() => noteElder))
    .with({ action: "roofs" }, () => (state.phase === "declare" ? noteDeclare : fill(noteRoofs, { n: state.roofs })))
    .with({ action: "gate" }, () => fill(noteGate, { n: state.gate.length }))
    .with({ action: "kabar" }, () => fill(noteNews, { n: nextNews(spec, state) ?? 0 }))
    .otherwise(() => null);
}
