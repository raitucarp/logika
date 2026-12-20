import { filter, find, some } from "lodash-es";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import { type End } from "./rules";
import { type Link, type LinkStep, type Spot } from "./links";
import type { Scene } from "./scene";
import { keyOf, type SessionState } from "./state";
import { fill, itemName } from "./text";
import type { Labels, Row, Item } from "./types";
import { createLinkTying } from "./link-tying";

/**
 * Clicks on the items of finite rows: select an item, then click one in the
 * neighbouring row to tie a rope (the rules decide whether it may be tied),
 * or click the selected item again to untie its ropes. After serving, Baiq
 * Nur's questions are answered by clicking the partner.
 */
export function createLinking(labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { where, layer, palette } = scene;
  const {
    floatOk,
    chainDone,
    chainOnly,
    notAdjacent,
    chainFirst,
    alreadyLinked,
    ownWrong,
    doubled,
    chainWrong,
    floatCut,
    cutDone,
    askIdle,
    askWrong,
    askOk,
    askCall,
    locked,
  } = labels;
  const { toast, mistake, good, finish, idle, synchronize, floatAt } = flow;
  const lstep = () => flow.step() as LinkStep;
  const rows = (): Row[] => lstep().rows;
  const name = ({ row, id }: End) => itemName(labels, rows()[row], id);
  const spotId = ({ row, member }: Spot) => {
    const isItemOfMember = ({ of, id }: Item) => (of ?? id) === member;
    return find(rows()[row].items, isItemOfMember)?.id ?? member;
  };
  const spotName = (spot: Spot) => name({ row: spot.row, id: spotId(spot) });
  const at = (end: End) => where({ item: end });
  const hop = ({ row, id }: End) => layer.rows[row]?.byId.get(id)?.hop();
  /** Ropes of the item on the boards in play (straight ropes once chained). */
  const ropesOf = ({ row, id }: End) => {
    const isRopeOfItem = ({ up, first, lower, second }: Link) =>
      (up === row ? first === id : lower === row && second === id) &&
      (state.chained ? lower - up === 2 : lower - up === 1);
    return filter(state.links, isRopeOfItem);
  };
  const { tie } = createLinkTying({
    rows,
    state,
    lstep,
    labels,
    mistake,
    at,
    hop,
    good,
    floatOk,
    finish,
    chainDone,
    toast,
    chainOnly,
    notAdjacent,
    synchronize,
    chainFirst,
    alreadyLinked,
    ownWrong,
    name,
    doubled,
    spotName,
    chainWrong,
  });

  const untie = (end: End) => {
    const mine = ropesOf(end);
    state.selected = null;
    const isNotLocked = ({ isLocked }: Link) => !isLocked;
    const loose = filter(mine, isNotLocked);
    if (mine.length > loose.length) toast(fill(locked, { x: name(end) }), "info");
    if (loose.length > 0) {
      const isTightLink = (link: Link) => !loose.includes(link);
      state.links = filter(state.links, isTightLink);
      floatAt(at(end), floatCut, palette.inkSoft);
      toast(fill(cutDone, { x: name(end) }), "info");
    }
    synchronize();
  };

  /** Baiq Nur asked for the partner of an item; the click must name it. */
  const answerAsk = (end: End, ask: string) => {
    const { row, id } = end;
    const linkStep = lstep();
    const askRow = some(rows()[1].items, { id: ask }) ? 1 : 0;
    const asked = { row: askRow, id: ask };
    const isLinkOfAskedItem = ({ second, first }: Link) => (askRow === 1 ? second === ask : first === ask);
    const link = find(state.links, isLinkOfAskedItem);
    const partner = link ? { row: 1 - askRow, id: askRow === 1 ? link.first : link.second } : null;
    if (row === askRow || !partner)
      return toast(fill(askIdle, { x: name(asked), w: wordsOf(labels, linkStep)[1 - askRow] }), "info");
    if (id !== partner.id)
      return mistake(
        fill(askWrong, { x: name(asked), y: name(partner), z: name(end) }),
        { keys: [keyOf(end)], tone: "bad" },
        at(end)
      );
    const next = (state.asking ?? 0) + 1;
    const asks = linkStep.kind === "pasang" ? (linkStep.asks ?? []) : [];
    const text = fill(askOk, { x: name(asked), y: name(partner) });
    if (next >= asks.length)
      return void finish(
        linkStep.kind === "pasang" && linkStep.done ? linkStep.done : text,
        { keys: [keyOf(end), keyOf(asked)], tone: "good" },
        at(end)
      );
    state.asking = next;
    good(at(end), floatOk, { keys: [keyOf(end), keyOf(asked)], tone: "good" });
    toast(
      `${text} ${fill(askCall, { x: name({ row: some(rows()[1].items, { id: asks[next] }) ? 1 : 0, id: asks[next] }) })}`,
      "info"
    );
  };

  const clickItem = (end: End) => {
    const { row, id } = end;
    if (!idle()) return;
    const linkStep = lstep();
    if (state.asking !== null && linkStep.kind === "pasang") return answerAsk(end, (linkStep.asks ?? [])[state.asking]);
    const selected = state.selected;
    if (selected && selected.row === row && selected.id === id) return untie(end);
    if (!selected || selected.row === row) {
      state.selected = end;
      return synchronize();
    }
    tie(selected, end);
  };

  return { clickItem, name, spotName };
}

export type Linking = ReturnType<typeof createLinking>;
