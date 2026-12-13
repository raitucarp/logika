import { chunk, compact, filter, includes, join, map, sortBy, take, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { CardText } from "./card";
import { inBoardOrder, type OrderInfo, type ToolKind } from "./order";
import { pairOf, type Pair } from "./rules";
import type { Verdict } from "./verdict";
import { setText, sup, type Note, type Work } from "./work";
import type { Labels } from "./types";

/** Turns workshop state into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

export const toolName = (labels: Labels, kind: ToolKind) => labels[`tool${upperFirst(kind) as Capitalize<ToolKind>}`];
export const toolNote = (labels: Labels, kind: ToolKind) => labels[`note${upperFirst(kind) as Capitalize<ToolKind>}`];

/** ⟨x, y⟩ with the pegs' in-world labels (math notation). */
export const pairText = (info: OrderInfo, [x, y]: Pair) => `⟨${info.label(x)},${info.label(y)}⟩`;
/** Pair keys in board order (by first, then second peg). */
const ordered = (info: OrderInfo, keys: string[]) => sortBy(keys, (k) => map(pairOf(k), (v) => String(info.pegs.indexOf(v)).padStart(3, "0")).join(""));
const keysText = (info: OrderInfo, labels: Labels, keys: string[]) => join(map(ordered(info, keys), (k) => pairText(info, pairOf(k))), labels.listJoin);
const pegsText = (info: OrderInfo, ids: string[]) => setText(inBoardOrder(info, ids), info.label);

/** Splits a list of pair texts into rows of three. */
const rowsOf = (items: string[], sep: string) => map(chunk(items, 3), (r) => join(r, sep));

export const aText = (info: OrderInfo, a: string[]) => pegsText(info, a);
export const chainText = (info: OrderInfo, chain: string[]) => join(map(chain, info.label), "→");

/** The sign over the workbench: the formula of what it holds and how much. */
export function benchText(info: OrderInfo, labels: Labels, w: Work) {
  if (!w.loaded) return labels.benchEmpty;
  if (w.set) return fill(labels.benchSet, { expr: w.expr, set: pegsText(info, w.set) });
  return fill(labels.benchSign, { expr: w.expr, count: fill(labels.countThreads, { n: w.rel.length }) });
}

/** The order card: title, formula on hint levels, and the wanted threads (listed when few). */
export function cardText(info: OrderInfo, labels: Labels, hints: boolean): CardText {
  const o = info.spec;
  const want = info.target.rel ?? [];
  const rows = info.target.set
    ? [fill(labels.cardSet, { set: pegsText(info, info.target.set) })]
    : want.length <= 6
      ? rowsOf(map(ordered(info, want), (k) => pairText(info, pairOf(k))), labels.listJoin)
      : [fill(labels.countThreads, { n: want.length })];
  return { title: fill(labels.cardTitle, { customer: o.customer, title: o.title }), who: fill(labels.cardWho, { customer: o.customer }), what: o.title, formula: hints ? o.formula : null, rows };
}

const cutText = (info: OrderInfo, labels: Labels, a: string[], [x, y]: Pair) =>
  fill(labels.cutText, { x: info.label(x), y: info.label(y), out: join(map(filter(x === y ? [x] : [x, y], (v) => !includes(a, v)), info.label), labels.listJoin) });

/** The teaching toast after a tool was used. */
export function noteText(info: OrderInfo, labels: Labels, note: Note, a: string[]) {
  const L = info.label;
  return match(note)
    .with({ kind: "balik" }, (n) => (n.twice ? labels.doneBalikTwice : fill(labels.doneBalik, { n: n.n })))
    .with({ kind: "sambung" }, (n) => {
      if (n.count === 0) return fill(labels.doneSambungNone, { s: n.spool });
      const links = map(n.links, ([x, y, z]) => fill(labels.linkText, { x: L(x), y: L(y), z: L(z) }));
      return fill(labels.doneSambung, { links: join(links, labels.listJoin) + (n.count > n.links.length ? "…" : ""), n: n.count });
    })
    .with({ kind: "pangkas" }, (n) =>
      n.cut.length === 0 ? labels.donePangkasNone : fill(labels.donePangkas, { cut: join(map(take(n.cut, 3), (p) => cutText(info, labels, a, p)), labels.listJoin) })
    )
    .with({ kind: "sorot" }, (n) => fill(n.set.length ? labels.doneSorot : labels.doneSorotNone, { a: aText(info, a), set: pegsText(info, n.set) }))
    .with({ kind: "gabung" }, (n) => fill(labels.doneGabung, { s: n.spool, n: n.added }))
    .with({ kind: "buang" }, (n) =>
      n.removed.length ? fill(labels.doneBuang, { s: n.spool, list: join(map(n.removed, (p) => pairText(info, p)), labels.listJoin) }) : fill(labels.doneBuangNone, { s: n.spool })
    )
    .with({ kind: "power" }, (n) => {
      const pow = `${info.spec.start ?? ""}${sup(n.n)}`;
      if (n.empty) return fill(labels.donePowerEmpty, { pow, n: n.n });
      if (n.fresh.length === 0) return fill(labels.donePowerNone, { pow });
      return fill(labels.donePower, { pow, n: n.fresh.length, list: keysText(info, labels, take(n.fresh, 4)) + (n.fresh.length > 4 ? "…" : "") });
    })
    .with({ kind: "id" }, (n) => (n.added ? labels.doneId : labels.doneIdNone))
    .exhaustive();
}

/** Why a delivered product does not match the card (the concept behind the mismatch). */
export function verdictText(info: OrderInfo, labels: Labels, v: Verdict) {
  const why = match(v)
    .with({ kind: "ok" }, () => "")
    .with({ kind: "empty" }, () => labels.wrongEmpty)
    .with({ kind: "wantSet" }, () => labels.wantSet)
    .with({ kind: "wantRel" }, () => labels.wantRel)
    .with({ kind: "wrong" }, (d) => {
      const list = (ks: string[]) => (info.target.set ? pegsText(info, ks) : keysText(info, labels, take(ks, 4)) + (ks.length > 4 ? "…" : ""));
      const chain = d.chain ? fill(labels.wrongChain, { pair: pairText(info, [d.chain[0], d.chain[d.chain.length - 1]]), chain: chainText(info, d.chain), n: d.chain.length - 1 }) : null;
      return join(
        compact([
          d.miss.length ? fill(labels.wrongMiss, { list: list(d.miss) }) : null,
          d.extra.length ? fill(labels.wrongExtra, { list: list(d.extra) }) : null,
          d.swapped ? labels.wrongSwap : null,
          d.notation ? labels.wrongNotation : null,
          d.needId ? labels.wrongNeedId : null,
          chain,
        ]),
        " "
      );
    })
    .exhaustive();
  return `${why} ${info.spec.hint}`.trim();
}

/** Hover note of a bench thread: its jetties, and on the cloth the chain it was spliced from. */
export function threadNote(info: OrderInfo, labels: Labels, w: Work, key: string) {
  const [x, y] = pairOf(key);
  const chain = info.closure ? w.chains[key] : undefined;
  if (chain && chain.length > 2) return fill(labels.noteChain, { pair: pairText(info, [x, y]), chain: chainText(info, chain), n: chain.length - 1 });
  return fill(labels.noteThread, { pair: pairText(info, [x, y]), from: info.name(x), to: info.name(y) });
}

/** Hover note of a spool on the rack. */
export function spoolNote(info: OrderInfo, labels: Labels, id: string) {
  const s = info.spools[id];
  const pairs = s ? keysText(info, labels, s.rel) : "";
  return fill(pairs ? labels.noteSpool : labels.noteSpoolEmpty, { s: id, note: s?.note ?? "", pairs });
}
