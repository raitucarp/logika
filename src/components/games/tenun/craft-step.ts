import { filter, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { OrderInformation, Tool } from "./order";
import { compose, image, inverse, join, middles, minus, pairOf, pairsOf, restrict, type Relation } from "./rules";
import type { Outcome, Work } from "./work-types";

const wrap = ({ isAtomic, expression }: Work) => (isAtomic ? expression : `(${expression})`);

/** What a craft tool makes of the bench (with a teaching note). */
export function craftStep(
  information: OrderInformation,
  work: Work,
  tool: Tool,
  markedPegs: string[],
  markedSetText: string
): Outcome {
  const { spool, kind } = tool;
  const relation = information.spools[spool ?? ""]?.relation ?? [];
  const sid = spool ?? "";
  const last = { kind, before: work.relation, spool };
  const next = (relation: Relation, expression: string, isAtomic: boolean, isPure: boolean): Work => ({
    ...work,
    relation,
    expression,
    isAtomic,
    isPure,
    last,
  });
  const whenBalik = (): Outcome => ({
    kind: "done",
    work: next(inverse(work.relation), `${wrap(work)}⁻¹`, true, false),
    note: { kind: "balik", count: work.relation.length, isTwice: work.last?.kind === "balik" },
  });
  const whenSambung = (): Outcome => {
    const otherRelation = compose(work.relation, relation);
    const createLink = (pairKey: string): [string, string, string] => {
      const [x, z] = pairOf(pairKey);
      return [x, middles(work.relation, relation, x, z)[0] ?? x, z];
    };
    const links = map(take(otherRelation, 3), createLink);
    return {
      kind: "done",
      work: next(otherRelation, `(${work.expression} | ${sid})`, true, false),
      note: { kind: "sambung", spool: sid, links, count: otherRelation.length },
    };
  };
  const whenPangkas = (): Outcome => {
    const relation = restrict(work.relation, markedPegs);
    const isCutPair = (pairKey: string) => !relation.includes(pairKey);
    const cut = pairsOf(filter(work.relation, isCutPair));
    return {
      kind: "done",
      work: next(relation, `${wrap(work)}↾${markedSetText}`, true, false),
      note: { kind: "pangkas", cut, kept: relation.length },
    };
  };
  const whenSorot = (): Outcome => {
    const set = image(work.relation, markedPegs);
    return {
      kind: "done",
      work: { ...next(work.relation, `${wrap(work)}[${markedSetText}]`, true, false), set },
      note: { kind: "sorot", set },
    };
  };
  const whenGabung = (): Outcome => {
    const otherRelation = join(work.relation, relation);
    return {
      kind: "done",
      work: next(otherRelation, `${wrap(work)} ∪ ${sid}`, false, work.isPure),
      note: { kind: "gabung", spool: sid, added: otherRelation.length - work.relation.length },
    };
  };
  const whenBuang = (): Outcome => {
    const otherRelation = minus(work.relation, relation);
    const isRemovedPair = (pairKey: string) => !otherRelation.includes(pairKey);
    const removed = pairsOf(filter(work.relation, isRemovedPair));
    return {
      kind: "done",
      work: next(otherRelation, `${wrap(work)} ∖ ${sid}`, false, work.isPure),
      note: { kind: "buang", spool: sid, removed },
    };
  };
  return match(kind)
    .with("balik", whenBalik)
    .with("sambung", whenSambung)
    .with("pangkas", whenPangkas)
    .with("sorot", whenSorot)
    .with("gabung", whenGabung)
    .with("buang", whenBuang)
    .exhaustive();
}
