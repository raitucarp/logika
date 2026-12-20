import { constant, find, findIndex, sortBy } from "lodash-es";
import { match, P } from "ts-pattern";
import type { StagePointer } from "../engine";
import { deliver, giveBack } from "./actions";
import { callNext } from "./belt";
import { mergeDepots } from "./merge";
import { emitHud, toast } from "./outcome";
import { fill, hostOf } from "./rules";
import type { World, Crate } from "./types";
import type { StepDirection } from "../engine/types";

interface WhenWithCrateInput {
  crate: Crate;
}

interface OtherwiseMergePickedInput {
  picked: number | null;
}

const isNotBusy = ({ isBusy }: Crate) => !isBusy;
const readX = ({ x }: Crate) => -x;

/**
 * Harbour-master controls. Mouse: click a crate, then a warehouse (or the
 * boat). Keyboard: arrows choose a crate, 1–9 a warehouse, 0 the boat,
 * Space calls the next crate, Esc cancels.
 */
export function createInput(world: World) {
  const { state, labels, depots, specification, stage } = world;
  const selectedCrate = () => {
    const isSelectedCrate = ({ id, isBusy }: Crate) => id === state.selected && !isBusy;
    return find(world.crates, isSelectedCrate);
  };

  const select = (id: number | null) => {
    state.selected = id;
    state.pickedDepot = null;
    emitHud(world);
  };

  const onDepot = (index: number) => {
    const crate = selectedCrate();
    const host = hostOf(depots, index);
    const whenWithCrate = ({ crate }: WhenWithCrateInput) => deliver(world, crate, host);
    const whenNotMerge = () => toast(world, labels.pickCrateFirst, "info");
    const whenWithoutPicked = () => {
      state.pickedDepot = host;
      toast(world, fill(labels.pickDepot, { n: host + 1 }), "info");
    };
    const whenHost = () => (state.pickedDepot = null);
    const otherwiseMergePicked = ({ picked }: OtherwiseMergePickedInput) => {
      state.pickedDepot = null;
      mergeDepots(world, picked ?? host, host);
    };
    match({ crate, merge: Boolean(specification.merge), picked: state.pickedDepot })
      .with({ crate: P.nonNullable }, whenWithCrate)
      .with({ merge: false }, whenNotMerge)
      .with({ picked: P.nullish }, whenWithoutPicked)
      .with({ picked: host }, whenHost)
      .otherwise(otherwiseMergePicked);
  };

  const onBoat = () => {
    const crate = selectedCrate();
    if (crate) giveBack(world, crate);
    else callNext(world);
  };

  /** Step through the crates from the front of the belt backwards. */
  const cycle = (direction: StepDirection) => {
    const order = sortBy(world.crates.filter(isNotBusy), readX);
    if (order.length === 0) return;
    const hasSelectedId = ({ id }: Crate) => id === state.selected;
    const at = findIndex(order, hasSelectedId);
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
    const whenCrate = () => select(state.selected === data.id ? null : data.id);
    const whenDepot = () => onDepot(data.index);
    const otherwiseDeselect = () => select(null);
    match(data.role)
      .with("crate", whenCrate)
      .with("depot", whenDepot)
      .with("boat", onBoat)
      .otherwise(otherwiseDeselect);
  };

  /** Run a key action and report the key as handled. */
  const handled = (action: VoidFunction) => {
    action();
    return true;
  };

  const onKey = (key: string): boolean => {
    if (state.isOver) return false;
    const whenArrowRightOrArrowDown = () => {
      const selectNextCrate = () => cycle(1);
      return handled(selectNextCrate);
    };
    const whenArrowLeftOrArrowUp = () => {
      const selectPreviousCrate = () => cycle(-1);
      return handled(selectPreviousCrate);
    };
    const whenBoatKey = () => handled(onBoat);
    const whenSpaceKey = () => {
      const callNextCrate = () => callNext(world);
      return handled(callNextCrate);
    };
    const whenEscape = () => {
      const otherwiseDeselect = () => select(null);
      return handled(otherwiseDeselect);
    };
    const isDepotDigit = (pressedKey: string) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= depots.length;
    const whenDepotDigit = (pressedKey: string) => {
      const pressDepot = () => onDepot(Number(pressedKey) - 1);
      return handled(pressDepot);
    };
    return match(key)
      .with("ArrowRight", "ArrowDown", whenArrowRightOrArrowDown)
      .with("ArrowLeft", "ArrowUp", whenArrowLeftOrArrowUp)
      .with("0", "k", "K", whenBoatKey)
      .with(" ", whenSpaceKey)
      .with("Escape", whenEscape)
      .when(isDepotDigit, whenDepotDigit)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
