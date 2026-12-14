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
  const { toast, mistake, good, finish, idle, sync } = flow;
  const lstep = () => flow.step() as LinkStep;
  const rows = (): Row[] => lstep().rows;
  const name = (e: End) => itemName(labels, rows()[e.row], e.id);
  const spotId = (s: Spot) => find(rows()[s.row].items, (i) => (i.of ?? i.id) === s.member)?.id ?? s.member;
  const spotName = (s: Spot) => name({ row: s.row, id: spotId(s) });
  const at = (e: End) => scene.where({ item: e });
  const hop = (e: End) => scene.layer.rows[e.row]?.byId.get(e.id)?.hop();
  /** Ropes of the item on the boards in play (straight ropes once chained). */
  const ropesOf = (e: End) =>
    filter(state.links, (l) => (l.up === e.row ? l.a === e.id : l.lo === e.row && l.b === e.id) && (state.chained ? l.lo - l.up === 2 : l.lo - l.up === 1));

  const allChained = () => {
    const tops = rows()[0].items;
    return every(tops, (i) => some(state.links, { up: 0, lo: 2, a: i.id }));
  };

  const tie = (p: End, q: End) => {
    const s = lstep();
    const r = attempt(s, state.links, p, q, state.chained);
    const [wa, , wc] = wordsOf(labels, s);
    const bad = (why: string) => mistake(why, { keys: [keyOf(p), keyOf(q)], tone: "bad" }, at(q));
    match(r)
      .with({ kind: "ok" }, (o) => {
        state.links = [...state.links, o.link];
        state.selected = null;
        [p, q].forEach(hop);
        good(at(q), labels.floatOk, { keys: [keyOf(p), keyOf(q)], tone: "good" });
        if (s.kind === "rantai" && state.chained && allChained()) void finish(s.done ?? fill(labels.chainDone, { wa, wc }), null, at(q));
      })
      .with({ kind: "baris" }, () => {
        state.selected = q;
        toast(state.chained ? fill(labels.chainOnly, { wa, wc }) : labels.notAdjacent, "info");
        sync();
      })
      .with({ kind: "belumSambung" }, () => toast(fill(labels.chainFirst, { wa, wc }), "info"))
      .with({ kind: "sudah" }, () => toast(labels.alreadyLinked, "info"))
      .with({ kind: "bukanSendiri" }, (o) => bad(fill(labels.ownWrong, { a: name({ row: 0, id: o.a }), b: name({ row: 1, id: o.b }) })))
      .with({ kind: "ganda" }, (o) => {
        const other = o.spot.row === Math.min(p.row, q.row) ? Math.max(p.row, q.row) : Math.min(p.row, q.row);
        bad(fill(labels.doubled, { x: spotName(o.spot), other: name({ row: other, id: o.other }) }));
      })
      .with({ kind: "salahRantai" }, (o) =>
        bad(fill(labels.chainWrong, { a: name({ row: 0, id: o.a }), mid: name({ row: 1, id: o.mid }), end: name({ row: 2, id: o.end }), b: name({ row: 2, id: o.b }) }))
      )
      .exhaustive();
  };

  const untie = (e: End) => {
    const mine = ropesOf(e);
    state.selected = null;
    const loose = filter(mine, (l) => !l.locked);
    if (mine.length > loose.length) toast(fill(labels.locked, { x: name(e) }), "info");
    if (loose.length > 0) {
      state.links = filter(state.links, (l) => !loose.includes(l));
      flow.floatAt(at(e), labels.floatCut, scene.palette.inkSoft);
      toast(fill(labels.cutDone, { x: name(e) }), "info");
    }
    sync();
  };

  /** Baiq Nur asked for the partner of an item; the click must name it. */
  const answerAsk = (e: End, ask: string) => {
    const s = lstep();
    const askRow = some(rows()[1].items, { id: ask }) ? 1 : 0;
    const asked = { row: askRow, id: ask };
    const link = find(state.links, (l: Link) => (askRow === 1 ? l.b === ask : l.a === ask));
    const partner = link ? { row: 1 - askRow, id: askRow === 1 ? link.a : link.b } : null;
    if (e.row === askRow || !partner) return toast(fill(labels.askIdle, { x: name(asked), w: wordsOf(labels, s)[1 - askRow] }), "info");
    if (e.id !== partner.id) return mistake(fill(labels.askWrong, { x: name(asked), y: name(partner), z: name(e) }), { keys: [keyOf(e)], tone: "bad" }, at(e));
    const next = (state.asking ?? 0) + 1;
    const asks = s.kind === "pasang" ? (s.asks ?? []) : [];
    const text = fill(labels.askOk, { x: name(asked), y: name(partner) });
    if (next >= asks.length) return void finish(s.kind === "pasang" && s.done ? s.done : text, { keys: [keyOf(e), keyOf(asked)], tone: "good" }, at(e));
    state.asking = next;
    good(at(e), labels.floatOk, { keys: [keyOf(e), keyOf(asked)], tone: "good" });
    toast(`${text} ${fill(labels.askCall, { x: name({ row: some(rows()[1].items, { id: asks[next] }) ? 1 : 0, id: asks[next] }) })}`, "info");
  };

  const clickItem = (e: End) => {
    if (!idle()) return;
    const s = lstep();
    if (state.asking !== null && s.kind === "pasang") return answerAsk(e, (s.asks ?? [])[state.asking]);
    const sel = state.selected;
    if (sel && sel.row === e.row && sel.id === e.id) return untie(e);
    if (!sel || sel.row === e.row) {
      state.selected = e;
      return sync();
    }
    tie(sel, e);
  };

  return { clickItem, name, spotName };
}

export type Linking = ReturnType<typeof createLinking>;
