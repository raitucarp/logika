import * as THREE from "three";
import { map } from "lodash-es";
import { makeRisoMaterial, shadowed } from "../engine";
import type { IsoStage, Tweener } from "../engine";
import { buildCloth } from "./cloth";
import { createClothView } from "./cloth-view";
import { SITE_TURN } from "./look";
import { makePanel } from "./panel";
import type { Plan } from "./plan";
import { buildScenery } from "./scenery";
import type { Labels, Spec } from "./types";

/** The canting: a copper bowl with a thin spout on a bamboo handle, hovering over the cell it will dot. */
function makeCanting() {
  const group = new THREE.Group();
  const copper = makeRisoMaterial({ color: "#b8733a", metalness: 0.4, roughness: 0.4, halftone: 0.2 });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), copper);
  bowl.scale.set(1, 0.8, 1.2);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.26, 6), copper);
  spout.rotation.x = Math.PI / 2.8;
  spout.position.set(0, -0.1, -0.16);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.7, 7), makeRisoMaterial({ color: "#c9a865" }));
  handle.rotation.z = -Math.PI / 3;
  handle.position.set(0.32, 0.18, 0.05);
  group.add(shadowed(bowl), spout, handle);
  group.visible = false;
  group.userData.noFrame = true;
  return group;
}

interface HoldState {
  cell: THREE.Vector3 | null;
}

/**
 * Builds the workshop of one step for one canvas shape: the gawangan the
 * plan places (the first answers the pointer), the papan, the canting and
 * the scenery around them.
 */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels, plan: Plan, tween: Tweener) {
  const { frames } = plan;
  const { palette, root } = stage;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);
  const builds = map(frames, (placedFrame, index) => buildCloth(placedFrame, spec, labels, palette, index === 0));
  const views = map(builds, (build) => createClothView(build, palette, labels, tween));
  const panel = makePanel(palette, plan.panel);
  const canting = makeCanting();
  site.add(...map(builds, "group"), panel.group, canting);

  const xs = [...map(frames, ({ at, look }) => at.x + look.ext.sx0), ...map(frames, ({ at, look }) => at.x + look.ext.sx1), plan.panel.at.x - plan.panel.w / 2, plan.panel.at.x + plan.panel.w / 2];
  const [x0, x1] = [Math.min(...xs) - 3.2, Math.max(...xs) + 3.2];
  const first = frames[0];
  const isWide = plan.shape === "wide";
  const scenery = buildScenery(palette, {
    x0,
    x1,
    darsih: new THREE.Vector3(first.at.x + first.look.ext.sx0 - (isWide ? 1.3 : 0.9), 0.26, isWide ? 0.8 : -0.6),
    laras: new THREE.Vector3(first.at.x + first.look.ext.sx0 - (isWide ? 0.9 : 0.5), 0, isWide ? -1.2 : -1.9),
    liong: isWide
      ? new THREE.Vector3(plan.panel.at.x + plan.panel.w / 2 + 0.7, 0, 0.7)
      : new THREE.Vector3(plan.panel.at.x + plan.panel.w / 2 + 0.6, 0, plan.panel.at.z),
  });
  site.add(scenery.group);

  const hold: HoldState = { cell: null };
  /** The canting hovers over a cell of the main cloth (null: put away). */
  const aimCanting = (col: string | null, row: string | null) => {
    const view = views[0];
    canting.visible = !!col && !!row && !!view;
    if (!col || !row || !view) return void (hold.cell = null);
    hold.cell = view.at(col, row).add(new THREE.Vector3(first.at.x + 0.16, first.at.y + 0.3, first.at.z + 0.38));
    canting.position.copy(hold.cell);
  };

  const tick = (_dt: number, elapsed: number) => {
    scenery.tick(elapsed);
    if (hold.cell) canting.position.y = hold.cell.y + Math.sin(elapsed * 3) * 0.04;
  };

  return { site, plan, builds, views, panel, canting, aimCanting, tick };
}

export type Scene = ReturnType<typeof buildScene>;
