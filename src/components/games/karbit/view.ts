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
export function createView(spec: Spec, labels: Labels, ex: Expanded, scene: Scene) {
  const w = spec.cannons;
  const start = spec.start ?? 1;
  const round = (state: SessionState) => ex.rounds[state.round] ?? ex.rounds[0];
  const walk = { beat: -COUNT_IN, hot: -1 };
  const playing = (state: SessionState) => state.phase === "hitung" || state.phase === "salvo";

  const syncCannons = (state: SessionState) => {
    const r = round(state);
    const shown = ex.rounds[gridRoundOf(ex.rounds, state.round)];
    scene.layer.cannons.forEach((c, i) => {
      c.setValue(shown?.kind === "salvo" ? valueText(labels, shown.source, i) : null);
      c.setHint(r.kind === "salvo" && r.hint && r.want[i] && !state.fired[i] && !state.solved);
    });
  };

  const syncMarkers = (state: SessionState) => {
    const plan = scene.layer.plan;
    const items = plankItems(labels, round(state), state);
    const hot = state.hover?.button ? findIndex(items, (it) => !!it && it.target.button === state.hover?.button && it.target.option === state.hover?.option) : -1;
    walk.hot = state.phase === "selesai" ? -1 : hot;
    const spot = plan && hot >= 0 ? plan.planks[state.round]?.[hot] : undefined;
    scene.hover.visible = !!spot;
    if (spot) {
      scene.hover.position.set(spot.x, 0.04, spot.z);
      scene.hover.scale.set(spot.w / 1.1, 1, 1);
    }
    if (plan) scene.board.setPlanks(plan.planks[state.round] ?? [], items);
  };

  const sync = (state: SessionState) => {
    const t = boardText(labels, round(state), ex.lists);
    scene.board.setText([t.sub, t.big, t.title]);
    scene.layer.grid?.setRows(gridRows(ex, labels, w, start, state.round, state));
    syncCannons(state);
    syncMarkers(state);
  };

  const tick = (dt: number, elapsed: number, state: SessionState) => {
    const on = playing(state);
    walk.beat = on ? state.beat : walk.beat + (-COUNT_IN - walk.beat) * (1 - Math.exp(-dt * 2.5));
    scene.setWalk(walk.beat, walk.beat);
    const active = on ? Math.floor(state.beat) : -1;
    const pulse = on ? Math.max(0, 1 - (state.beat - Math.floor(state.beat)) * 3) : 0;
    scene.layer.cannons.forEach((c, i) => {
      c.setNumber(String(start + i), i === active);
      c.tick(dt, i === active ? pulse : 0);
    });
    scene.tick(dt, elapsed);
    scene.board.tick(dt, elapsed, walk.hot >= 0 ? walk.hot : null);
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;
