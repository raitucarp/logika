import * as THREE from "three";
import { map } from "lodash-es";
import { makeMarker } from "../engine";
import type { IsoStage, Tweener } from "../engine";
import { createBoard } from "./board";
import { createClimbView } from "./climb-view";
import { screenBox, siteToWorld } from "./frame";
import { SITE_TURN } from "./layout";
import { makePanel } from "./panel";
import { panelPoints, panelX, type Plan } from "./plan";
import { buildScenery } from "./scenery";
import { makeSeedTray } from "./seeds";
import { sortedNames } from "./tree";
import type { Spec } from "./types";

/**
 * Builds the alaman of one level (turned so the banyan faces the viewer):
 * the board where the tarombo grows, the seed tray (grow levels), the climb
 * window (climb levels), the papan tarombo and the scenery.
 */
export function buildScene(stage: IsoStage, spec: Spec, plan: Plan, ui: number, tween: Tweener) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const board = createBoard(palette, ui);
  const tree = plan.tree;
  const seeds = spec.grow && tree ? makeSeedTray(map(sortedNames(tree, tree.ids), (id) => ({ id, text: tree.label[id] })), palette, ui) : null;
  const climb = spec.climb ? createClimbView(palette, ui, tween) : null;
  const panel = makePanel(palette, ui);
  const px = panelX(plan, ui);
  panel.group.position.set(px, 0, 0);
  const left = Math.min(...map(plan.points, "x")) - 1.2;
  const scenery = buildScenery(left, px + 3.0 * ui, 4.6, palette);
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

  const frameBox = () => {
    site.updateMatrixWorld(true);
    const pts = map([...plan.points, ...panelPoints(plan, ui)], siteToWorld);
    return screenBox([panel.group], pts);
  };

  const tick = (dt: number, elapsed: number) => {
    board.tick(dt, elapsed);
    seeds?.tick(dt, elapsed);
    climb?.tick(dt, elapsed);
  };

  return { site, board, seeds, climb, panel, markAt, showClimb, frameBox, tick };
}

export type Scene = ReturnType<typeof buildScene>;
