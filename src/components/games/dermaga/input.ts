import { find, findIndex, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { StagePointer } from "../engine";
import { deliver, giveBack } from "./actions";
import { callNext } from "./belt";
import { mergeDepots } from "./merge";
import { emitHud, toast } from "./outcome";
import { fill, hostOf } from "./rules";
import type { World } from "./types";

/**
 * Harbour-master controls. Mouse: click a crate, then a warehouse (or the
 * boat). Keyboard: arrows choose a crate, 1–9 a warehouse, 0 the boat,
 * Space calls the next crate, Esc cancels.
 */
export function createInput(w: World) {
  const { state, labels } = w;
  const selectedCrate = () => find(w.crates, (c) => c.id === state.selected && !c.busy);

  const select = (id: number | null) => {
    state.selected = id;
    state.pickedDepot = null;
    emitHud(w);
  };

  const onDepot = (index: number) => {
    const crate = selectedCrate();
    const host = hostOf(w.depots, index);
    match({ crate, merge: Boolean(w.spec.merge), picked: state.pickedDepot })
      .with({ crate: P.nonNullable }, ({ crate: c }) => deliver(w, c, host))
      .with({ merge: false }, () => toast(w, labels.pickCrateFirst, "info"))
      .with({ picked: P.nullish }, () => {
        state.pickedDepot = host;
        toast(w, fill(labels.pickDepot, { n: host + 1 }), "info");
      })
      .with({ picked: host }, () => (state.pickedDepot = null))
      .otherwise(({ picked }) => {
        state.pickedDepot = null;
        mergeDepots(w, picked ?? host, host);
      });
  };

  const onBoat = () => {
    const crate = selectedCrate();
    if (crate) giveBack(w, crate);
    else callNext(w);
  };

  /** Step through the crates from the front of the belt backwards. */
  const cycle = (dir: 1 | -1) => {
    const order = sortBy(
      w.crates.filter((c) => !c.busy),
      (c) => -c.x
    );
    if (order.length === 0) return;
    const at = findIndex(order, (c) => c.id === state.selected);
    const next = at < 0 ? 0 : (at + dir + order.length) % order.length;
    select(order[next].id);
  };

  const onPointer = (p: StagePointer) => {
    if (state.over) return;
    const hit = w.stage.pick(p.clientX, p.clientY);
    if (p.kind === "move") {
      state.hovered = hit;
      return;
    }
    if (p.kind !== "down") return;
    const data = hit?.userData ?? {};
    match(data.role as string | undefined)
      .with("crate", () => select(state.selected === data.id ? null : (data.id as number)))
      .with("depot", () => onDepot(data.index as number))
      .with("boat", onBoat)
      .otherwise(() => select(null));
  };

  /** Run a key action and report the key as handled. */
  const handled = (action: () => void) => {
    action();
    return true;
  };

  const onKey = (key: string): boolean => {
    if (state.over) return false;
    return match(key)
      .with("ArrowRight", "ArrowDown", () => handled(() => cycle(1)))
      .with("ArrowLeft", "ArrowUp", () => handled(() => cycle(-1)))
      .with("0", "k", "K", () => handled(onBoat))
      .with(" ", () => handled(() => callNext(w)))
      .with("Escape", () => handled(() => select(null)))
      .when(
        (k) => /^[1-9]$/.test(k) && Number(k) <= w.depots.length,
        (k) => handled(() => onDepot(Number(k) - 1))
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
