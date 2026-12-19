import { every, filter, find, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import { attempt, type End, type Link, type LinkStep, type Spot } from "./rules";
import type { Scene } from "./scene";
import { keyOf, type SessionState } from "./state";
import { fill, itemName } from "./text";
import type { Labels, Row } from "./types";

/**
 * Clicks on the items of finite rows: select an item, then click one in the
 * neighbouring row to tie a rope (the rules decide whether it may be tied),
 * or click the selected item again to untie its ropes. After serving, Baiq
 * Nur's questions are answered by clicking the partner.
 */
export function createLinking(labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { where, layer, palette } = scene;
  const { floatOk, chainDone, chainOnly, notAdjacent, chainFirst, alreadyLinked, ownWrong, doubled, chainWrong, floatCut, cutDone, askIdle, askWrong, askOk, askCall, locked } = labels;
  const { toast, mistake, good, finish, idle, sync, floatAt } = flow;
  const lstep = () => flow.step() as LinkStep;
  const rows = (): Row[] => lstep().rows;
  const name = ({ row, id }: End) => itemName(labels, rows()[row], id);
  const spotId = ({ row, member }: Spot) => find(rows()[row].items, ({ of, id }) => (of ?? id) === member)?.id ?? member;
  const spotName = (spot: Spot) => name({ row: spot.row, id: spotId(spot) });
  const at = (end: End) => where({ item: end });
  const hop = ({ row, id }: End) => layer.rows[row]?.byId.get(id)?.hop();
  /** Ropes of the item on the boards in play (straight ropes once chained). */
  const ropesOf = ({ row, id }: End) =>
    filter(state.links, ({ up, a, lo, b }) => (up === row ? a === id : lo === row && b === id) && (state.chained ? lo - up === 2 : lo - up === 1));

  const allChained = () => {
    const tops = rows()[0].items;
    return every(tops, ({ id }) => some(state.links, { up: 0, lo: 2, a: id }));
  };

  const tie = (end: End, otherEnd: End) => {
    const { row } = end;
    const linkStep = lstep();
    const currentAttempt = attempt(linkStep, state.links, end, otherEnd, state.chained);
    const [wa, , wc] = wordsOf(labels, linkStep);
    const bad = (why: string) => mistake(why, { keys: [keyOf(end), keyOf(otherEnd)], tone: "bad" }, at(otherEnd));
    match(currentAttempt)
      .with({ kind: "ok" }, ({ link }) => {
        state.links = [...state.links, link];
        state.selected = null;
        [end, otherEnd].forEach(hop);
        good(at(otherEnd), floatOk, { keys: [keyOf(end), keyOf(otherEnd)], tone: "good" });
        if (linkStep.kind === "rantai" && state.chained && allChained()) void finish(linkStep.done ?? fill(chainDone, { wa, wc }), null, at(otherEnd));
      })
      .with({ kind: "baris" }, () => {
        state.selected = otherEnd;
        toast(state.chained ? fill(chainOnly, { wa, wc }) : notAdjacent, "info");
        sync();
      })
      .with({ kind: "belumSambung" }, () => toast(fill(chainFirst, { wa, wc }), "info"))
      .with({ kind: "sudah" }, () => toast(alreadyLinked, "info"))
      .with({ kind: "bukanSendiri" }, ({ a, b }) => bad(fill(ownWrong, { a: name({ row: 0, id: a }), b: name({ row: 1, id: b }) })))
      .with({ kind: "ganda" }, (o) => {
        const { spot } = o;
        const other = spot.row === Math.min(row, otherEnd.row) ? Math.max(row, otherEnd.row) : Math.min(row, otherEnd.row);
        bad(fill(doubled, { x: spotName(spot), other: name({ row: other, id: o.other }) }));
      })
      .with({ kind: "salahRantai" }, ({ a, mid, end, b }) =>
        bad(fill(chainWrong, { a: name({ row: 0, id: a }), mid: name({ row: 1, id: mid }), end: name({ row: 2, id: end }), b: name({ row: 2, id: b }) }))
      )
      .exhaustive();
  };

  const untie = (end: End) => {
    const mine = ropesOf(end);
    state.selected = null;
    const loose = filter(mine, ({ isLocked }) => !isLocked);
    if (mine.length > loose.length) toast(fill(locked, { x: name(end) }), "info");
    if (loose.length > 0) {
      state.links = filter(state.links, (link) => !loose.includes(link));
      floatAt(at(end), floatCut, palette.inkSoft);
      toast(fill(cutDone, { x: name(end) }), "info");
    }
    sync();
  };

  /** Baiq Nur asked for the partner of an item; the click must name it. */
  const answerAsk = (end: End, ask: string) => {
    const { row, id } = end;
    const linkStep = lstep();
    const askRow = some(rows()[1].items, { id: ask }) ? 1 : 0;
    const asked = { row: askRow, id: ask };
    const link = find(state.links, ({ b, a }: Link) => (askRow === 1 ? b === ask : a === ask));
    const partner = link ? { row: 1 - askRow, id: askRow === 1 ? link.a : link.b } : null;
    if (row === askRow || !partner) return toast(fill(askIdle, { x: name(asked), w: wordsOf(labels, linkStep)[1 - askRow] }), "info");
    if (id !== partner.id) return mistake(fill(askWrong, { x: name(asked), y: name(partner), z: name(end) }), { keys: [keyOf(end)], tone: "bad" }, at(end));
    const next = (state.asking ?? 0) + 1;
    const asks = linkStep.kind === "pasang" ? (linkStep.asks ?? []) : [];
    const text = fill(askOk, { x: name(asked), y: name(partner) });
    if (next >= asks.length) return void finish(linkStep.kind === "pasang" && linkStep.done ? linkStep.done : text, { keys: [keyOf(end), keyOf(asked)], tone: "good" }, at(end));
    state.asking = next;
    good(at(end), floatOk, { keys: [keyOf(end), keyOf(asked)], tone: "good" });
    toast(`${text} ${fill(askCall, { x: name({ row: some(rows()[1].items, { id: asks[next] }) ? 1 : 0, id: asks[next] }) })}`, "info");
  };

  const clickItem = (end: End) => {
    const { row, id } = end;
    if (!idle()) return;
    const linkStep = lstep();
    if (state.asking !== null && linkStep.kind === "pasang") return answerAsk(end, (linkStep.asks ?? [])[state.asking]);
    const sel = state.selected;
    if (sel && sel.row === row && sel.id === id) return untie(end);
    if (!sel || sel.row === row) {
      state.selected = end;
      return sync();
    }
    tie(sel, end);
  };

  return { clickItem, name, spotName };
}

export type Linking = ReturnType<typeof createLinking>;
