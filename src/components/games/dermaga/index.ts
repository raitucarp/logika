import { floor } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { arrange } from "./arrange";
import { buildBoat } from "./boat";
import { updateBelt } from "./belt";
import { makeDepot } from "./depot";
import { viewFor } from "./frame";
import { createInput } from "./input";
import { makeMarkers, updateMarkers } from "./markers";
import { emitHud, toast } from "./outcome";
import { buildScenery } from "./scenery";
import { longestSign, makeSignBoard } from "./signs";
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
  const ctx = { labels, universe: spec.universe ?? [], palette };
  const depots = spec.depots.map((d, i) => makeDepot(d, i, ctx));
  const markers = makeMarkers(palette);
  const scenery = buildScenery(palette);
  const board = makeSignBoard();
  stage.root.add(scenery.group, board, boat.group, markers.hover, markers.select, markers.depot);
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
    plan: { wide: true, count: depots.length, f: 1, longest: 0 },
    scene: { pier: scenery.pier, shore: scenery.shore, boatSign: boat.sign, board },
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

  // Lay out for the canvas size, again whenever it changes (turning a phone, resizing a window).
  const longest = longestSign(w);
  const seen = { width: 0, height: 0 };
  const fitView = () => {
    const { clientWidth, clientHeight } = stage.canvas;
    // A canvas not laid out yet gets a desktop size until it has one.
    const [width, height] = clientWidth > 0 && clientHeight > 0 ? [clientWidth, clientHeight] : [1218, 685];
    if (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1) return;
    Object.assign(seen, { width, height });
    const { plan, center, half } = viewFor(width, height, depots.length, longest);
    arrange(w, plan);
    stage.setView(center, half);
  };
  fitView();

  const unsubscribe = stage.onFrame((dt, elapsed) => {
    fitView();
    boat.update(elapsed);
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
