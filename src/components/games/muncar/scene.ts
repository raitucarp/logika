import * as THREE from "three";
import { makeFigure, makeMarker, makePulseMaterial } from "../engine";
import type { IsoStage } from "../engine";
import type { CrateMesh } from "./crate";
import { buildFloor } from "./floor";
import { buildPieces, type Pieces } from "./pieces";
import type { Plan } from "./plan";
import { createPlaques } from "./plaques";
import { buildScenery } from "./scenery";
import { buildShed, type ShedView } from "./shed";
import { dropObject, label } from "./sprites";
import type { Labels, Spec } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * Builds the hall for one level: scenery, floor, fixed pieces, the shed,
 * the plaques, Wahyu, the hover ring, the glowing strip that shows a whole
 * class (one diagonal, running on beyond the window) and the floating hint
 * of what a push would write. `place` lays everything out for a plan (text
 * scale); crate meshes live in `crates` and are made by the view.
 */
export function buildScene(stage: IsoStage, spec: Spec, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  root.add(site);
  const wahyu = makeFigure(palette.nila, palette.gold);
  wahyu.scale.setScalar(0.85);
  const hover = makeMarker(palette.ink, 0.46);
  hover.visible = false;
  const laneGeo = new THREE.PlaneGeometry(0.62, 1);
  laneGeo.rotateX(-Math.PI / 2);
  const lane = new THREE.Mesh(laneGeo, makePulseMaterial(palette.gold));
  lane.rotation.y = Math.PI / 4;
  lane.renderOrder = 1;
  lane.visible = false;
  const hint = label(" ", { color: palette.ink, background: palette.paper, border: palette.ink, size: 0.3 });
  hint.visible = false;
  hint.renderOrder = 9;
  addAll(site, wahyu, hover, lane, hint);
  const plaques = createPlaques(site, palette);

  const layer = {
    plan: null as Plan | null,
    built: [] as THREE.Object3D[],
    pieces: null as Pieces | null,
    shed: null as ShedView | null,
    scenery: null as ReturnType<typeof buildScenery> | null,
    crates: new Map<string, CrateMesh>(),
  };

  const place = (plan: Plan) => {
    layer.built.forEach(dropObject);
    layer.crates.forEach((c) => dropObject(c.group));
    layer.crates.clear();
    const scenery = buildScenery(spec, palette);
    const floor = buildFloor(spec, labels, palette, plan.k);
    const pieces = buildPieces(spec, labels, plan, palette);
    const shed = buildShed(spec, labels, plan, palette);
    addAll(site, scenery.group, floor.group, pieces.group, shed.group);
    Object.assign(layer, { plan, built: [scenery.group, floor.group, pieces.group, shed.group], pieces, shed, scenery });
    hint.userData.k = plan.k;
    plaques.place(plan);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (p: THREE.Vector3) => site.localToWorld(p.clone());

  const tick = (dt: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.shed?.tick(dt, elapsed);
    plaques.tick(dt, elapsed);
  };

  return { site, wahyu, hover, lane, hint, plaques, layer, palette, place, world, tick };
}

export type Scene = ReturnType<typeof buildScene>;
