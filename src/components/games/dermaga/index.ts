import { floor } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { buildBoat, buildGulls } from "./boat";
import { updateBelt } from "./belt";
import { makeDepot } from "./depot";
import { createInput } from "./input";
import { VIEW, viewHalfHeight } from "./layout";
import { makeMarkers, updateMarkers } from "./markers";
import { emitHud, toast } from "./outcome";
import { buildScenery } from "./scenery";
import type { Labels, Spec, World } from "./types";

/**
 * Dermaga Rempah — a real-time harbour sorting game. Crates of spices (or
 * numbers) roll off the boat; the harbour master sends each one to the
 * warehouse whose set is *equal* to the crate's set (extensionality), sends
 * look-alikes back to the boat, and joins warehouses whose differently
 * worded signs name the same set.
 */
export const dermagaGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const { palette } = stage;
  const tw = createTweener(stage);
  const boat = buildBoat(palette, labels.boat);
  const gulls = buildGulls(palette);
  const ctx = { labels, universe: spec.universe ?? [], palette };
  const depots = spec.depots.map((d, i) => makeDepot(d, i, spec.depots.length, ctx));
  const markers = makeMarkers(palette);
  stage.root.add(buildScenery(palette), boat.group, gulls.group, markers.hover, markers.select, markers.depot);
  depots.forEach((d) => stage.root.add(d.group));

  const w: World = {
    stage,
    tw,
    spec,
    labels,
    emit,
    depots,
    crates: [],
    boat: boat.group,
    markers,
    tag: { sprite: null, owner: null },
    state: {
      time: 0,
      lives: spec.lives,
      mistakes: 0,
      resolved: 0,
      spawned: 0,
      clock: spec.belt > 0 ? spec.every : 0,
      selected: null,
      pickedDepot: null,
      hovered: null,
      over: false,
    },
  };

  const view = { aspect: 0 };
  const fitView = () => {
    const aspect = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight);
    if (Math.abs(aspect - view.aspect) < 0.01) return;
    view.aspect = aspect;
    stage.setView(VIEW.center, viewHalfHeight(aspect));
  };
  fitView();

  const unsubscribe = stage.onFrame((dt, elapsed) => {
    fitView();
    boat.update(elapsed);
    gulls.update(elapsed);
    if (!w.state.over) {
      const before = floor(w.state.time);
      w.state.time += dt;
      updateBelt(w, dt, elapsed);
      if (floor(w.state.time) !== before) emitHud(w);
    }
    updateMarkers(w);
  });

  emitHud(w);
  if (spec.hint) toast(w, spec.hint, "info");
  const input = createInput(w);

  return {
    dispose: () => {
      unsubscribe();
      tw.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
