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
  loaded: boolean;
  /** Threads on the bench (craft) or on the cloth R ∪ R² ∪ … (closure). */
  rel: Rel;
  /** Pegs lit by Menyorot: the bench then holds a set, not threads. */
  set: string[] | null;
  /** Formula of what the bench holds (Unicode). */
  expr: string;
  atomic: boolean;
  /** Only spools, ∪ and ∖ so far: threads keep the ink of their spool. */
  pure: boolean;
  /** Closure: the latest power Rⁿ, its n, and a chain of n steps behind each pair. */
  cur: Rel;
  n: number;
  idDone: boolean;
  chains: Record<string, string[]>;
  curChains: Record<string, string[]>;
  /** The last tool and the bench before it (to explain a swapped splice). */
  last: { kind: ToolKind; before: Rel; spool?: string } | null;
}

export type Note =
  | { kind: "balik"; n: number; twice: boolean }
  | { kind: "sambung"; spool: string; links: [string, string, string][]; count: number }
  | { kind: "pangkas"; cut: Pair[]; kept: number }
  | { kind: "sorot"; set: string[] }
  | { kind: "gabung"; spool: string; added: number }
  | { kind: "buang"; spool: string; removed: Pair[] }
  | { kind: "power"; n: number; fresh: Rel; empty: boolean }
  | { kind: "id"; added: number };

export type Outcome = { kind: "empty" } | { kind: "needA" } | { kind: "onSet" } | { kind: "done"; work: Work; note: Note };

const SUP = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
export const sup = (n: number) => map(String(n), (d) => SUP[Number(d)]).join("");
export const setText = (ids: string[], label: (id: string) => string) => (ids.length ? `{${map(ids, label).join(", ")}}` : "∅");

const blank: Work = { loaded: false, rel: [], set: null, expr: "", atomic: true, pure: true, cur: [], n: 0, idDone: false, chains: {}, curChains: {}, last: null };

/** A spool freshly loaded on the bench (or, in closure orders, R¹ on the cloth). */
export function loadWork(info: OrderInfo, id: string): Work {
  const r = info.spools[id]?.rel ?? [];
  const chains = fromPairs(map(pairsOf(r), ([x, y]) => [keyOf(x, y), [x, y]]));
  return { ...blank, loaded: true, rel: r, expr: id, cur: r, n: 1, chains, curChains: chains };
}

export const startWork = (info: OrderInfo): Work => (info.spec.start ? loadWork(info, info.spec.start) : blank);

const wrap = (w: Work) => (w.atomic ? w.expr : `(${w.expr})`);

/** The cloth's formula: R ∪ R² ∪ … ∪ Rⁿ (∪ Id). */
const clothExpr = (base: string, n: number, id: boolean) => {
  const powers = n <= 3 ? map([1, 2, 3].slice(0, n), (k) => (k === 1 ? base : `${base}${sup(k)}`)).join(" ∪ ") : `${base} ∪ … ∪ ${base}${sup(n)}`;
  return id ? `${powers} ∪ Id` : powers;
};

function closureStep(info: OrderInfo, w: Work, t: Tool): Outcome {
  const base = info.spec.start ?? "";
  if (t.kind === "gabung") {
    const id = info.spools[t.spool ?? ""]?.rel ?? [];
    const rel = join(w.rel, id);
    const work = { ...w, rel, idDone: true, expr: clothExpr(base, w.n, true), last: null };
    return { kind: "done", work, note: { kind: "id", added: rel.length - w.rel.length } };
  }
  const { next, chains } = nextPower(w.cur, w.curChains, info.spools[t.spool ?? base]?.rel ?? []);
  const fresh = filter(next, (k) => !w.rel.includes(k));
  const n = w.n + 1;
  const work = { ...w, rel: join(w.rel, next), cur: next, curChains: chains, chains: { ...fromPairs(map(fresh, (k) => [k, chains[k]])), ...w.chains }, n, expr: clothExpr(base, n, w.idDone), last: null };
  return { kind: "done", work, note: { kind: "power", n, fresh, empty: next.length === 0 } };
}

/** What a craft tool makes of the bench (with a teaching note). */
function craftStep(info: OrderInfo, w: Work, t: Tool, a: string[], aText: string): Outcome {
  const s = info.spools[t.spool ?? ""]?.rel ?? [];
  const sid = t.spool ?? "";
  const last = { kind: t.kind, before: w.rel, spool: t.spool };
  const next = (rel: Rel, expr: string, atomic: boolean, pure: boolean): Work => ({ ...w, rel, expr, atomic, pure, last });
  return match(t.kind)
    .with("balik", (): Outcome => ({
      kind: "done",
      work: next(inverse(w.rel), `${wrap(w)}⁻¹`, true, false),
      note: { kind: "balik", n: w.rel.length, twice: w.last?.kind === "balik" },
    }))
    .with("sambung", (): Outcome => {
      const r = compose(w.rel, s);
      const links = map(take(r, 3), (k): [string, string, string] => {
        const [x, z] = pairOf(k);
        return [x, middles(w.rel, s, x, z)[0] ?? x, z];
      });
      return { kind: "done", work: next(r, `(${w.expr} | ${sid})`, true, false), note: { kind: "sambung", spool: sid, links, count: r.length } };
    })
    .with("pangkas", (): Outcome => {
      const r = restrict(w.rel, a);
      const cut = pairsOf(filter(w.rel, (k) => !r.includes(k)));
      return { kind: "done", work: next(r, `${wrap(w)}↾${aText}`, true, false), note: { kind: "pangkas", cut, kept: r.length } };
    })
    .with("sorot", (): Outcome => {
      const set = image(w.rel, a);
      return { kind: "done", work: { ...next(w.rel, `${wrap(w)}[${aText}]`, true, false), set }, note: { kind: "sorot", set } };
    })
    .with("gabung", (): Outcome => {
      const r = join(w.rel, s);
      return { kind: "done", work: next(r, `${wrap(w)} ∪ ${sid}`, false, w.pure), note: { kind: "gabung", spool: sid, added: r.length - w.rel.length } };
    })
    .with("buang", (): Outcome => {
      const r = minus(w.rel, s);
      const removed = pairsOf(filter(w.rel, (k) => !r.includes(k)));
      return { kind: "done", work: next(r, `${wrap(w)} ∖ ${sid}`, false, w.pure), note: { kind: "buang", spool: sid, removed } };
    })
    .exhaustive();
}

/** Applies tool `t` with the marked peg set `a` (its text `aText`). */
export function applyTool(info: OrderInfo, w: Work, t: Tool, a: string[], aText: string): Outcome {
  return match({ loaded: w.loaded, set: w.set !== null, noA: (t.kind === "pangkas" || t.kind === "sorot") && a.length === 0, closure: info.closure })
    .with({ loaded: false }, (): Outcome => ({ kind: "empty" }))
    .with({ set: true }, (): Outcome => ({ kind: "onSet" }))
    .with({ closure: true }, () => closureStep(info, w, t))
    .with({ noA: true }, (): Outcome => ({ kind: "needA" }))
    .otherwise(() => craftStep(info, w, t, a, aText));
}
