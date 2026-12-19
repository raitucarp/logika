import { findIndex } from "lodash-es";
import { gridRows } from "./gridview";
import { plankItems } from "./planks";
import { COUNT_IN } from "./rules";
import { gridRoundOf, type Expanded } from "./rounds";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { boardText, valueText } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the riverbank in step with the session state: the firing sheet and
 * its planks, Kak Ros' lamps, the values above the cannons, the tutorial
 * rings, the hover ring, and (every frame) Iman's walk with the beat ring
 * and the pulse of the number of the cannon whose beat it is.
 */
export function createView(spec: Spec, labels: Labels, expanded: Expanded, scene: Scene) {
  const { layer, board, setWalk } = scene;
  const { rounds, lists } = expanded;
  const width = spec.cannons;
  const start = spec.start ?? 1;
  const round = ({ round }: SessionState) => rounds[round] ?? rounds[0];
  const walk = { beat: -COUNT_IN, hot: -1 };
  const playing = ({ phase }: SessionState) => phase === "hitung" || phase === "salvo";

  const syncCannons = (state: SessionState) => {
    const currentRound = round(state);
    const shown = rounds[gridRoundOf(rounds, state.round)];
    layer.cannons.forEach(({ setValue, setHint }, index) => {
      setValue(shown?.kind === "salvo" ? valueText(labels, shown.source, index) : null);
      setHint(currentRound.kind === "salvo" && currentRound.hint && currentRound.want[index] && !state.fired[index] && !state.isSolved);
    });
  };

  const syncMarkers = (state: SessionState) => {
    const { plan } = layer;
    const items = plankItems(labels, round(state), state);
    const hot = state.hover?.button ? findIndex(items, (plankItem) => !!plankItem && plankItem.target.button === state.hover?.button && plankItem.target.option === state.hover?.option) : -1;
    walk.hot = state.phase === "selesai" ? -1 : hot;
    const spot = plan && hot >= 0 ? plan.planks[state.round]?.[hot] : undefined;
    scene.hover.visible = !!spot;
    if (spot) {
      scene.hover.position.set(spot.x, 0.04, spot.z);
      scene.hover.scale.set(spot.w / 1.1, 1, 1);
    }
    if (plan) board.setPlanks(plan.planks[state.round] ?? [], items);
  };

  const sync = (state: SessionState) => {
    const t = boardText(labels, round(state), lists);
    board.setText([t.sub, t.big, t.title]);
    layer.grid?.setRows(gridRows(expanded, labels, width, start, state.round, state));
    syncCannons(state);
    syncMarkers(state);
  };

  const tick = (deltaSeconds: number, elapsed: number, state: SessionState) => {
    const isOn = playing(state);
    walk.beat = isOn ? state.beat : walk.beat + (-COUNT_IN - walk.beat) * (1 - Math.exp(-deltaSeconds * 2.5));
    setWalk(walk.beat, walk.beat);
    const active = isOn ? Math.floor(state.beat) : -1;
    const pulse = isOn ? Math.max(0, 1 - (state.beat - Math.floor(state.beat)) * 3) : 0;
    layer.cannons.forEach(({ setNumber, tick }, index) => {
      setNumber(String(start + index), index === active);
      tick(deltaSeconds, index === active ? pulse : 0);
    });
    scene.tick(deltaSeconds, elapsed);
    board.tick(deltaSeconds, elapsed, walk.hot >= 0 ? walk.hot : null);
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
