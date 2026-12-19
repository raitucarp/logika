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
export function createInput(world: World) {
  const { state, labels, depots, spec, stage } = world;
  const selectedCrate = () => find(world.crates, ({ id, isBusy }) => id === state.selected && !isBusy);

  const select = (id: number | null) => {
    state.selected = id;
    state.pickedDepot = null;
    emitHud(world);
  };

  const onDepot = (index: number) => {
    const crate = selectedCrate();
    const host = hostOf(depots, index);
    match({ crate, merge: Boolean(spec.merge), picked: state.pickedDepot })
      .with({ crate: P.nonNullable }, ({ crate: c }) => deliver(world, c, host))
      .with({ merge: false }, () => toast(world, labels.pickCrateFirst, "info"))
      .with({ picked: P.nullish }, () => {
        state.pickedDepot = host;
        toast(world, fill(labels.pickDepot, { n: host + 1 }), "info");
      })
      .with({ picked: host }, () => (state.pickedDepot = null))
      .otherwise(({ picked }) => {
        state.pickedDepot = null;
        mergeDepots(world, picked ?? host, host);
      });
  };

  const onBoat = () => {
    const crate = selectedCrate();
    if (crate) giveBack(world, crate);
    else callNext(world);
  };

  /** Step through the crates from the front of the belt backwards. */
  const cycle = (direction: 1 | -1) => {
    const order = sortBy(
      world.crates.filter(({ isBusy }) => !isBusy),
      ({ x }) => -x
    );
    if (order.length === 0) return;
    const at = findIndex(order, ({ id }) => id === state.selected);
    const next = at < 0 ? 0 : (at + direction + order.length) % order.length;
    select(order[next].id);
  };

  const onPointer = ({ clientX, clientY, kind }: StagePointer) => {
    if (state.isOver) return;
    const hit = stage.pick(clientX, clientY);
    if (kind === "move") {
      state.hovered = hit;
      return;
    }
    if (kind !== "down") return;
    const data = hit?.userData ?? {};
    match(data.role)
      .with("crate", () => select(state.selected === data.id ? null : data.id))
      .with("depot", () => onDepot(data.index))
      .with("boat", onBoat)
      .otherwise(() => select(null));
  };

  /** Run a key action and report the key as handled. */
  const handled = (action: () => void) => {
    action();
    return true;
  };

  const onKey = (key: string): boolean => {
    if (state.isOver) return false;
    return match(key)
      .with("ArrowRight", "ArrowDown", () => handled(() => cycle(1)))
      .with("ArrowLeft", "ArrowUp", () => handled(() => cycle(-1)))
      .with("0", "k", "K", () => handled(onBoat))
      .with(" ", () => handled(() => callNext(world)))
      .with("Escape", () => handled(() => select(null)))
      .when(
        (pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= depots.length,
        (pressedKey) => handled(() => onDepot(Number(pressedKey) - 1))
      )
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
