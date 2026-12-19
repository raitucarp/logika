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

export const toolName = (labels: Labels, kind: ToolKind) => labels[`tool${upperFirst(kind)}`];
export const toolNote = (labels: Labels, kind: ToolKind) => labels[`note${upperFirst(kind)}`];

/** ⟨x, y⟩ with the pegs' in-world labels (math notation). */
export const pairText = ({ label }: OrderInfo, [x, y]: Pair) => `⟨${label(x)},${label(y)}⟩`;
/** Pair keys in board order (by first, then second peg). */
const ordered = ({ pegs }: OrderInfo, keys: string[]) => sortBy(keys, (key) => map(pairOf(key), (v) => String(pegs.indexOf(v)).padStart(3, "0")).join(""));
const keysText = (info: OrderInfo, { listJoin }: Labels, keys: string[]) => join(map(ordered(info, keys), (k) => pairText(info, pairOf(k))), listJoin);
const pegsText = (info: OrderInfo, ids: string[]) => setText(inBoardOrder(info, ids), info.label);

/** Splits a list of pair texts into rows of three. */
const rowsOf = (items: string[], sep: string) => map(chunk(items, 3), (r) => join(r, sep));

export const aText = (info: OrderInfo, a: string[]) => pegsText(info, a);
export const chainText = ({ label }: OrderInfo, chain: string[]) => join(map(chain, label), "→");

/** The sign over the workbench: the formula of what it holds and how much. */
export function benchText(info: OrderInfo, labels: Labels, work: Work) {
  const { isLoaded, set, expr, rel } = work;
  const { benchEmpty, benchSet, benchSign, countThreads } = labels;
  if (!isLoaded) return benchEmpty;
  if (set) return fill(benchSet, { expr, set: pegsText(info, set) });
  return fill(benchSign, { expr, count: fill(countThreads, { n: rel.length }) });
}

/** The order card: title, formula on hint levels, and the wanted threads (listed when few). */
export function cardText(info: OrderInfo, labels: Labels, hasHints: boolean): CardText {
  const { cardSet, listJoin, countThreads, cardTitle, cardWho } = labels;
  const { target, spec } = info;
  const want = target.rel ?? [];
  const wantRows = () =>
    want.length <= 6
      ? rowsOf(map(ordered(info, want), (k) => pairText(info, pairOf(k))), listJoin)
      : [fill(countThreads, { n: want.length })];
  const rows = target.set ? [fill(cardSet, { set: pegsText(info, target.set) })] : wantRows();
  return { title: fill(cardTitle, { customer: spec.customer, title: spec.title }), who: fill(cardWho, { customer: spec.customer }), what: spec.title, formula: hasHints ? spec.formula : null, rows };
}

const cutText = ({ label }: OrderInfo, { cutText, listJoin }: Labels, a: string[], [x, y]: Pair) =>
  fill(cutText, { x: label(x), y: label(y), out: join(map(filter(x === y ? [x] : [x, y], (v) => !includes(a, v)), label), listJoin) });

/** The teaching toast after a tool was used. */
export function noteText(info: OrderInfo, labels: Labels, note: Note, a: string[]) {
  const { doneBalikTwice, doneBalik, doneSambungNone, linkText, doneSambung, listJoin, donePangkasNone, donePangkas, doneSorot, doneSorotNone, doneGabung, doneBuang, doneBuangNone, donePowerEmpty, donePowerNone, donePower, doneId, doneIdNone } = labels;
  const { label, spec } = info;
  const L = label;
  return match(note)
    .with({ kind: "balik" }, ({ isTwice, n }) => (isTwice ? doneBalikTwice : fill(doneBalik, { n })))
    .with({ kind: "sambung" }, (n) => {
      const { count, spool } = n;
      if (count === 0) return fill(doneSambungNone, { s: spool });
      const links = map(n.links, ([x, y, z]) => fill(linkText, { x: L(x), y: L(y), z: L(z) }));
      return fill(doneSambung, { links: join(links, listJoin) + (count > n.links.length ? "…" : ""), n: count });
    })
    .with({ kind: "pangkas" }, ({ cut }) =>
      cut.length === 0 ? donePangkasNone : fill(donePangkas, { cut: join(map(take(cut, 3), (pair) => cutText(info, labels, a, pair)), listJoin) })
    )
    .with({ kind: "sorot" }, ({ set }) => fill(set.length ? doneSorot : doneSorotNone, { a: aText(info, a), set: pegsText(info, set) }))
    .with({ kind: "gabung" }, ({ spool, added }) => fill(doneGabung, { s: spool, n: added }))
    .with({ kind: "buang" }, ({ removed, spool }) =>
      removed.length ? fill(doneBuang, { s: spool, list: join(map(removed, (pair) => pairText(info, pair)), listJoin) }) : fill(doneBuangNone, { s: spool })
    )
    .with({ kind: "power" }, ({ n, isEmptyCase, fresh }) => {
      const pow = `${spec.start ?? ""}${sup(n)}`;
      if (isEmptyCase) return fill(donePowerEmpty, { pow, n });
      if (fresh.length === 0) return fill(donePowerNone, { pow });
      return fill(donePower, { pow, n: fresh.length, list: keysText(info, labels, take(fresh, 4)) + (fresh.length > 4 ? "…" : "") });
    })
    .with({ kind: "id" }, ({ added }) => (added ? doneId : doneIdNone))
    .exhaustive();
}

/** Why a delivered product does not match the card (the concept behind the mismatch). */
export function verdictText(info: OrderInfo, labels: Labels, verdict: Verdict) {
  const { wrongEmpty, wantSet, wantRel, wrongChain, wrongMiss, wrongExtra, wrongSwap, wrongNotation, wrongNeedId } = labels;
  const { target, spec } = info;
  const why = match(verdict)
    .with({ kind: "ok" }, () => "")
    .with({ kind: "empty" }, () => wrongEmpty)
    .with({ kind: "wantSet" }, () => wantSet)
    .with({ kind: "wantRel" }, () => wantRel)
    .with({ kind: "wrong" }, (d) => {
      const { miss, extra, isSwapped, hasNotation, isIdNeeded } = d;
      const list = (ks: string[]) => (target.set ? pegsText(info, ks) : keysText(info, labels, take(ks, 4)) + (ks.length > 4 ? "…" : ""));
      const chain = d.chain ? fill(wrongChain, { pair: pairText(info, [d.chain[0], d.chain[d.chain.length - 1]]), chain: chainText(info, d.chain), n: d.chain.length - 1 }) : null;
      return join(
        compact([
          miss.length ? fill(wrongMiss, { list: list(miss) }) : null,
          extra.length ? fill(wrongExtra, { list: list(extra) }) : null,
          isSwapped ? wrongSwap : null,
          hasNotation ? wrongNotation : null,
          isIdNeeded ? wrongNeedId : null,
          chain,
        ]),
        " "
      );
    })
    .exhaustive();
  return `${why} ${spec.hint}`.trim();
}

/** Hover note of a bench thread: its jetties, and on the cloth the chain it was spliced from. */
export function threadNote(info: OrderInfo, labels: Labels, work: Work, key: string) {
  const { noteChain, noteThread } = labels;
  const { isClosure, name } = info;
  const [x, y] = pairOf(key);
  const chain = isClosure ? work.chains[key] : undefined;
  if (chain && chain.length > 2) return fill(noteChain, { pair: pairText(info, [x, y]), chain: chainText(info, chain), n: chain.length - 1 });
  return fill(noteThread, { pair: pairText(info, [x, y]), from: name(x), to: name(y) });
}

/** Hover note of a spool on the rack. */
export function spoolNote(info: OrderInfo, labels: Labels, id: string) {
  const { noteSpool, noteSpoolEmpty } = labels;
  const spool = info.spools[id];
  const pairs = spool ? keysText(info, labels, spool.rel) : "";
  return fill(pairs ? noteSpool : noteSpoolEmpty, { s: id, note: spool?.note ?? "", pairs });
}
