import { constant, flatMap, isEqual, times } from "lodash-es";
import { match } from "ts-pattern";
import type { GameModule, HudItem } from "../engine/types";
import { createBeadKit } from "./beads";
import { buildIsland } from "./board";
import { createEventHandler } from "./events";
import { createFramer } from "./framer";
import { hudItems, type UiState } from "./hud";
import { createInput } from "./input";
import { lookFor } from "./look";
import { buildShop } from "./shop";
import { createSimilarity, step } from "./simulation";
import { createTowersView } from "./towers-view";
import type { Labels, Specification } from "./types";
import { createUnitsView } from "./units-view";

interface HudState {
  last: HudItem[];
  coins: number;
}

/**
 * Benteng Bilangan — tower defence where every tower is a set. ℕ, ℤ, ℚ, ℝ
 * towers catch only their own members, alphabet looms catch finite strings
 * (Λ fits every loom), and nets hold infinite sequences that never end.
 */
export const bentengGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const state = createSimilarity(level.specification);
  const ui: UiState = { pick: null, isFast: false, isPaused: false };
  const kit = createBeadKit(stage.palette);
  const look = lookFor(false);
  const island = buildIsland(stage.root, level.specification, state.path, stage.palette);
  const { pads } = island;
  const shop = buildShop(stage.root, level.specification.towers, stage.palette, kit, labels);
  const units = createUnitsView(stage, state.path, kit, look);
  const towers = createTowersView(stage, kit, look);
  const handle = createEventHandler({ stage, state, labels, emit, units, towers, look });
  const framer = createFramer({ stage, specification: level.specification, path: state.path, shop, look, island });
  framer.fit();

  const hud: HudState = { last: [], coins: -1 };
  const refreshHud = () => {
    const items = hudItems(state, ui, labels);
    if (state.coins !== hud.coins) shop.refresh(state.coins);
    hud.coins = state.coins;
    if (isEqual(items, hud.last)) return;
    hud.last = items;
    emit({ type: "hud", items });
  };
  const input = createInput({ stage, state, ui, shop, pads, towers, labels, emit, changed: refreshHud });
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    const steps = match({ isHalted: ui.isPaused || state.status !== "play", isFast: ui.isFast })
      .with({ isHalted: true }, constant(0))
      .with({ isFast: true }, constant(2))
      .otherwise(constant(1));
    const createEvent = () => step(state, deltaSeconds);
    const events = flatMap(times(steps), createEvent);
    units.synchronize(state.units, elapsed);
    events.forEach(handle);
    towers.idle(elapsed);
    refreshHud();
  };

  const stopFrame = stage.onFrame(advanceFrame);

  refreshHud();
  input.toastStart();

  return {
    dispose: () => {
      stopFrame();
      towers.dispose();
      units.dispose();
      kit.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
