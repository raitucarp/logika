import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsometricStage, Tweener } from "../engine";
import { createBoard } from "./board";
import { createClimbView } from "./climb-view";
import { SITE_TURN } from "./layout";
import type { Plan } from "./look";
import { makePanel } from "./panel";
import { buildScenery } from "./scenery";
import { makeSeedTray } from "./seeds";
import { sortedNames } from "./tree";
import type { Specification } from "./types";

/**
 * Builds the alaman of one level (turned so the banyan faces the viewer):
 * the board where the tarombo grows, the seed tray (grow levels), the climb
 * window (climb levels), the papan tarombo and the scenery, where the plan
 * puts them (papan beside the banyan, or in front on tall canvases).
 */
export function buildScene(stage: IsometricStage, specification: Specification, plan: Plan, tween: Tweener) {
  const { shown, tray, panelAt } = plan;
  const { palette, root } = stage;
  const { ui } = plan;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const board = createBoard(palette, plan);
  const { tree } = plan;
  const createSeedCard = (id: string) => ({ id, text: shown(id, tree?.label[id] ?? id) });
  const seeds =
    specification.grow && tree
      ? makeSeedTray(map(sortedNames(tree, tree.ids), createSeedCard), palette, ui, tray)
      : null;
  const climb = specification.climb ? createClimbView(palette, ui, tween, plan.climb) : null;
  const panel = makePanel(palette, ui, plan.panel);
  panel.group.position.copy(panelAt);
  const { x0, x1, z1, props } = plan.scenery;
  const scenery = buildScenery(x0, x1, z1, palette, props);
  const ring = makeMarker(palette.ink, 0.5);
  ring.visible = false;
  site.add(scenery.group, board.group, panel.group, ring, ...(seeds ? [seeds.group] : []));

  /** Hover ring anywhere on the site (board, tray, climb). */
  const markAt = (at: THREE.Vector3 | null, size = 1) => {
    ring.visible = !!at;
    if (at) ring.position.set(at.x, at.y - 0.24, at.z);
    ring.scale.setScalar(size);
  };

  /** Switch from the board to the climb window: the board leaves the site, so none of its knots can still be picked. */
  const showClimb = () => {
    board.group.removeFromParent();
    seeds?.group.removeFromParent();
    if (climb) site.add(climb.group);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    board.tick(deltaSeconds, elapsed);
    seeds?.tick(deltaSeconds, elapsed);
    climb?.tick(deltaSeconds, elapsed);
  };

  return { site, plan, board, seeds, climb, panel, markAt, showClimb, tick };
}

export type Scene = ReturnType<typeof buildScene>;
