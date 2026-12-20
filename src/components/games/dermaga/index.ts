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
import type { Labels, Specification, World, DepotSpecification, Depot } from "./types";

/**
 * Dermaga Rempah — a real-time harbour sorting game. Crates of spices (or
 * numbers) roll off the boat; the harbour master sends each one to the
 * warehouse whose set is *equal* to the crate's set (extensionality), sends
 * look-alikes back to the boat, and joins warehouses whose differently
 * worded signs name the same set.
 */
export const dermagaGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const { palette } = stage;
  const tweener = createTweener(stage);
  const boat = buildBoat(palette, labels.boat);
  const context = { labels, universe: specification.universe ?? [], palette };
  const createDepot = (depot: DepotSpecification, index: number) => makeDepot(depot, index, context);
  const depots = specification.depots.map(createDepot);
  const markers = makeMarkers(palette);
  const scenery = buildScenery(palette);
  const board = makeSignBoard();
  stage.root.add(scenery.group, board, boat.group, markers.hover, markers.select, markers.depot);
  const addRoot = ({ group }: Depot) => stage.root.add(group);
  depots.forEach(addRoot);

  const world: World = {
    stage,
    tween: tweener,
    specification,
    labels,
    emit,
    depots,
    crates: [],
    boat: boat.group,
    plan: { isWide: true, count: depots.length, textFactor: 1, longest: 0 },
    scene: { pier: scenery.pier, shore: scenery.shore, boatSign: boat.sign, board },
    markers,
    tag: { sprite: null, owner: null },
    state: {
      time: 0,
      lives: specification.lives,
      mistakes: 0,
      resolved: 0,
      spawned: 0,
      clock: specification.belt > 0 ? specification.every : 0,
      selected: null,
      pickedDepot: null,
      hovered: null,
      isOver: false,
    },
  };

  // Lay out for the canvas size, again whenever it changes (turning a phone, resizing a window).
  const longest = longestSign(world);
  const seen = { width: 0, height: 0 };
  const fitView = () => {
    const { clientWidth, clientHeight } = stage.canvas;
    // A canvas not laid out yet gets a desktop size until it has one.
    const [width, height] = clientWidth > 0 && clientHeight > 0 ? [clientWidth, clientHeight] : [1218, 685];
    if (Math.abs(width - seen.width) < 1 && Math.abs(height - seen.height) < 1) return;
    Object.assign(seen, { width, height });
    const { plan, center, half } = viewFor(width, height, depots.length, longest);
    arrange(world, plan);
    stage.setView(center, half);
  };
  fitView();
  const updateFrame = (deltaSeconds: number, elapsed: number) => {
    fitView();
    boat.update(elapsed);
    if (!world.state.isOver) {
      const before = floor(world.state.time);
      world.state.time += deltaSeconds;
      updateBelt(world, deltaSeconds, elapsed);
      if (floor(world.state.time) !== before) emitHud(world);
    }
    updateMarkers(world);
  };

  const unsubscribe = stage.onFrame(updateFrame);

  emitHud(world);
  if (specification.hint) toast(world, specification.hint, "info");
  const input = createInput(world);

  return {
    dispose: () => {
      unsubscribe();
      tweener.dispose();
      stage.root.rotation.y = 0;
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
