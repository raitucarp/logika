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

export const targetKey = (t: Target | null) => (t ? `${t.fig ?? ""}|${t.plot ?? ""}|${t.line ?? ""}|${t.rope ?? ""}|${t.declare ?? ""}|${t.action ?? ""}` : "");

export function noteOf(spec: Spec, labels: Labels, reasons: Reasons, state: SessionState, t: Target): string | null {
  const audit = state.phase === "audit";
  const known = () => activeOf(spec, state.placed, state.struck);

  const fig = (key: string) => {
    const id = idOf(key);
    const why = state.why.get(`fig:${id}`);
    if (why || audit) return why ?? null;
    return homeOf(state.houses, id) < 0 ? fill(labels.noteWaiting, { x: id, lines: testimoniesOf(labels, known(), id) }) : null;
  };

  const plot = (p: number) => {
    const m = state.houses[p];
    const why = state.why.get(`plot:${p}`);
    if (why || audit || !m) return why ?? (m ? null : labels.notePlot);
    return m.length > 1 ? fill(labels.noteHouse, { same: sameClasses(labels, m), set: setOf(labels, m) }) : fill(labels.noteSingle, { x: m[0] });
  };

  const line = (i: number) => {
    const testimony = spec.testimonies?.[i];
    if (!testimony) return spec.modulus ? fill(labels.noteRule, { n: spec.modulus }) : null;
    const clash = clashesOf(known()).some((c) => c.i === i);
    return lineNote(labels, reasons, testimony, { struck: state.struck.includes(i), clash });
  };

  const rope = (i: number) => {
    const r = spec.testimonies?.[i];
    if (!r) return null;
    const together = homeOf(state.houses, r.a) === homeOf(state.houses, r.b);
    const key = !r.kin ? labels.noteClashRope : together ? labels.noteCalm : labels.noteTaut;
    return fill(key, { a: r.a, b: r.b });
  };

  return match(t)
    .with({ fig: P.string }, ({ fig: f }) => fig(f))
    .with({ plot: P.number }, ({ plot: p }) => plot(p))
    .with({ line: P.number }, ({ line: l }) => line(l))
    .with({ rope: P.number }, ({ rope: r }) => rope(r))
    .with({ declare: P.number }, () => labels.noteDeclare)
    .with({ action: "check" }, () => state.why.get("elder") ?? (audit ? labels.noteApprove : spec.strict ? labels.strictNote : labels.noteElder))
    .with({ action: "roofs" }, () => (state.phase === "declare" ? labels.noteDeclare : fill(labels.noteRoofs, { n: state.roofs })))
    .with({ action: "gate" }, () => fill(labels.noteGate, { n: state.gate.length }))
    .with({ action: "kabar" }, () => fill(labels.noteNews, { n: nextNews(spec, state) ?? 0 }))
    .otherwise(() => null);
}
