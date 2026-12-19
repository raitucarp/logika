import { filter, fromPairs, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { OrderInfo, Tool, ToolKind } from "./order";
import { compose, image, inverse, join, keyOf, middles, minus, nextPower, pairOf, pairsOf, restrict, type Pair, type Rel } from "./rules";

/**
 * The workbench of one order as a pure value, and what every tool does to
 * it. Craft orders transform the threads on the bench; closure orders splice
 * powers Rⁿ⁺¹ = Rⁿ | R and keep their union on the cloth.
 */

export interface Work {
  readonly isLoaded: boolean;
  /** Threads on the bench (craft) or on the cloth R ∪ R² ∪ … (closure). */
  readonly rel: Rel;
  /** Pegs lit by Menyorot: the bench then holds a set, not threads. */
  readonly set: string[] | null;
  /** Formula of what the bench holds (Unicode). */
  readonly expr: string;
  readonly isAtomic: boolean;
  /** Only spools, ∪ and ∖ so far: threads keep the ink of their spool. */
  readonly isPure: boolean;
  /** Closure: the latest power Rⁿ, its n, and a chain of n steps behind each pair. */
  readonly cur: Rel;
  readonly n: number;
  readonly isIdDone: boolean;
  readonly chains: Record<string, string[]>;
  readonly curChains: Record<string, string[]>;
  /** The last tool and the bench before it (to explain a swapped splice). */
  readonly last: { readonly kind: ToolKind; readonly before: Rel; readonly spool?: string } | null;
}

export type Note =
  | { readonly kind: "balik"; readonly n: number; readonly isTwice: boolean }
  | { readonly kind: "sambung"; readonly spool: string; readonly links: [string, string, string][]; readonly count: number }
  | { readonly kind: "pangkas"; readonly cut: Pair[]; readonly kept: number }
  | { readonly kind: "sorot"; readonly set: string[] }
  | { readonly kind: "gabung"; readonly spool: string; readonly added: number }
  | { readonly kind: "buang"; readonly spool: string; readonly removed: Pair[] }
  | { readonly kind: "power"; readonly n: number; readonly fresh: Rel; readonly isEmptyCase: boolean }
  | { readonly kind: "id"; readonly added: number };

export type Outcome = { readonly kind: "empty" } | { readonly kind: "needA" } | { readonly kind: "onSet" } | { readonly kind: "done"; readonly work: Work; readonly note: Note };

const SUP = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
export const sup = (n: number) => map(String(n), (d) => SUP[Number(d)]).join("");
export const setText = (ids: string[], label: (id: string) => string) => (ids.length ? `{${map(ids, label).join(", ")}}` : "∅");

const blank: Work = { isLoaded: false, rel: [], set: null, expr: "", isAtomic: true, isPure: true, cur: [], n: 0, isIdDone: false, chains: {}, curChains: {}, last: null };

/** A spool freshly loaded on the bench (or, in closure orders, R¹ on the cloth). */
export function loadWork(info: OrderInfo, id: string): Work {
  const rel = info.spools[id]?.rel ?? [];
  const chains = fromPairs(map(pairsOf(rel), ([x, y]) => [keyOf(x, y), [x, y]]));
  return { ...blank, isLoaded: true, rel, expr: id, cur: rel, n: 1, chains, curChains: chains };
}

export const startWork = (info: OrderInfo): Work => (info.spec.start ? loadWork(info, info.spec.start) : blank);

const wrap = ({ isAtomic, expr }: Work) => (isAtomic ? expr : `(${expr})`);

/** The cloth's formula: R ∪ R² ∪ … ∪ Rⁿ (∪ Id). */
const clothExpr = (base: string, n: number, isIdentity: boolean) => {
  const powers = n <= 3 ? map([1, 2, 3].slice(0, n), (k) => (k === 1 ? base : `${base}${sup(k)}`)).join(" ∪ ") : `${base} ∪ … ∪ ${base}${sup(n)}`;
  return isIdentity ? `${powers} ∪ Id` : powers;
};

function closureStep(info: OrderInfo, otherWork: Work, tool: Tool): Outcome {
  const { kind, spool } = tool;
  const { cur, curChains, isIdDone } = otherWork;
  const base = info.spec.start ?? "";
  if (kind === "gabung") {
    const id = info.spools[spool ?? ""]?.rel ?? [];
    const rel = join(otherWork.rel, id);
    const work = { ...otherWork, rel, isIdDone: true, expr: clothExpr(base, otherWork.n, true), last: null };
    return { kind: "done", work, note: { kind: "id", added: rel.length - otherWork.rel.length } };
  }
  const { next, chains } = nextPower(cur, curChains, info.spools[spool ?? base]?.rel ?? []);
  const fresh = filter(next, (k) => !otherWork.rel.includes(k));
  const n = otherWork.n + 1;
  const work = { ...otherWork, rel: join(otherWork.rel, next), cur: next, curChains: chains, chains: { ...fromPairs(map(fresh, (k) => [k, chains[k]])), ...otherWork.chains }, n, expr: clothExpr(base, n, isIdDone), last: null };
  return { kind: "done", work, note: { kind: "power", n, fresh, isEmptyCase: next.length === 0 } };
}

/** What a craft tool makes of the bench (with a teaching note). */
function craftStep(info: OrderInfo, work: Work, tool: Tool, a: string[], aText: string): Outcome {
  const { spool, kind } = tool;
  const s = info.spools[spool ?? ""]?.rel ?? [];
  const sid = spool ?? "";
  const last = { kind, before: work.rel, spool };
  const next = (rel: Rel, expr: string, isAtomic: boolean, isPure: boolean): Work => ({ ...work, rel, expr, isAtomic, isPure, last });
  return match(kind)
    .with("balik", (): Outcome => ({
      kind: "done",
      work: next(inverse(work.rel), `${wrap(work)}⁻¹`, true, false),
      note: { kind: "balik", n: work.rel.length, isTwice: work.last?.kind === "balik" },
    }))
    .with("sambung", (): Outcome => {
      const r = compose(work.rel, s);
      const links = map(take(r, 3), (k): [string, string, string] => {
        const [x, z] = pairOf(k);
        return [x, middles(work.rel, s, x, z)[0] ?? x, z];
      });
      return { kind: "done", work: next(r, `(${work.expr} | ${sid})`, true, false), note: { kind: "sambung", spool: sid, links, count: r.length } };
    })
    .with("pangkas", (): Outcome => {
      const r = restrict(work.rel, a);
      const cut = pairsOf(filter(work.rel, (k) => !r.includes(k)));
      return { kind: "done", work: next(r, `${wrap(work)}↾${aText}`, true, false), note: { kind: "pangkas", cut, kept: r.length } };
    })
    .with("sorot", (): Outcome => {
      const set = image(work.rel, a);
      return { kind: "done", work: { ...next(work.rel, `${wrap(work)}[${aText}]`, true, false), set }, note: { kind: "sorot", set } };
    })
    .with("gabung", (): Outcome => {
      const r = join(work.rel, s);
      return { kind: "done", work: next(r, `${wrap(work)} ∪ ${sid}`, false, work.isPure), note: { kind: "gabung", spool: sid, added: r.length - work.rel.length } };
    })
    .with("buang", (): Outcome => {
      const r = minus(work.rel, s);
      const removed = pairsOf(filter(work.rel, (k) => !r.includes(k)));
      return { kind: "done", work: next(r, `${wrap(work)} ∖ ${sid}`, false, work.isPure), note: { kind: "buang", spool: sid, removed } };
    })
    .exhaustive();
}

/** Applies tool `t` with the marked peg set `a` (its text `aText`). */
export function applyTool(info: OrderInfo, work: Work, tool: Tool, a: string[], aText: string): Outcome {
  const { kind } = tool;
  const { isLoaded, set } = work;
  return match({ isLoaded, isSet: set !== null, isNoA: (kind === "pangkas" || kind === "sorot") && a.length === 0, isClosure: info.isClosure })
    .with({ isLoaded: false }, (): Outcome => ({ kind: "empty" }))
    .with({ isSet: true }, (): Outcome => ({ kind: "onSet" }))
    .with({ isClosure: true }, () => closureStep(info, work, tool))
    .with({ isNoA: true }, (): Outcome => ({ kind: "needA" }))
    .otherwise(() => craftStep(info, work, tool, a, aText));
}
