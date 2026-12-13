import { floor } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { arrange } from "./arrange";
import { buildBoat, buildGulls } from "./boat";
import { updateBelt } from "./belt";
import { makeDepot } from "./depot";
import { TALL_ASPECT, viewFor } from "./frame";
import { createInput } from "./input";
import { LAND_LANE } from "./lane";
import { makeMarkers, updateMarkers } from "./markers";
import { emitHud, toast } from "./outcome";
import { buildScenery } from "./scenery";
import { makeSignBoard } from "./signs";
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
  const depots = spec.depots.map((d, i) => makeDepot(d, i, ctx));
  const markers = makeMarkers(palette);
  const scenery = buildScenery(palette);
  const board = makeSignBoard(depots.length);
  stage.root.add(scenery.group, board, boat.group, gulls.group, markers.hover, markers.select, markers.depot);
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
    tall: false,
    lane: LAND_LANE,
    scene: { pier: scenery.pier, shore: scenery.shore, extras: scenery.extras, gulls: gulls.group, boatSign: boat.sign, board },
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

  // Lay out for the canvas shape, again whenever it turns between landscape and portrait.
  const view = { aspect: 0, laidOut: false };
  const fitView = () => {
    const { clientWidth: cw, clientHeight: ch } = stage.canvas;
    // A canvas not laid out yet gets the desktop shape until it has a size.
    const aspect = cw > 0 && ch > 0 ? cw / ch : 16 / 9;
    if (Math.abs(aspect - view.aspect) < 0.01) return;
    view.aspect = aspect;
    const tall = aspect < TALL_ASPECT;
    if (!view.laidOut || tall !== w.tall) arrange(w, tall);
    view.laidOut = true;
    const { center, half } = viewFor(aspect, depots.length);
    stage.setView(center, half);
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
      stage.root.rotation.y = 0;
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
