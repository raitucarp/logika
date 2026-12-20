import * as THREE from "three";
import { makeFigure, makeMarker, makePulseMaterial } from "../engine";
import type { IsometricStage } from "../engine";
import type { CrateMesh } from "./crate";
import { buildFloor } from "./floor";
import { buildPieces, type Pieces } from "./pieces";
import type { Plan } from "./plan";
import { createPlaques } from "./plaques";
import { buildScenery } from "./scenery";
import { buildShed, type ShedView } from "./shed";
import { dropObject, label } from "./sprites";
import type { Labels, Specification } from "./types";
import { addAll } from "@/lib/three-add";

interface SceneLayer {
  plan: Plan | null;
  built: THREE.Object3D[];
  pieces: Pieces | null;
  shed: ShedView | null;
  scenery: ReturnType<typeof buildScenery> | null;
  readonly crates: Map<string, CrateMesh>;
}

const dropObjectForPlace = ({ group }: CrateMesh) => dropObject(group);

/**
 * Builds the hall for one level: scenery, floor, fixed pieces, the shed,
 * the plaques, Wahyu, the hover ring, the glowing strip that shows a whole
 * class (one diagonal, running on beyond the window) and the floating hint
 * of what a push would write. `place` lays everything out for a plan (text
 * scale); crate meshes live in `crates` and are made by the view.
 */
export function buildScene(stage: IsometricStage, specification: Specification, labels: Labels) {
  const { palette, root } = stage;
  const site = new THREE.Group();
  root.add(site);
  const wahyu = makeFigure(palette.nila, palette.gold);
  wahyu.scale.setScalar(0.85);
  const hover = makeMarker(palette.ink, 0.46);
  hover.visible = false;
  const laneGeometry = new THREE.PlaneGeometry(0.62, 1);
  laneGeometry.rotateX(-Math.PI / 2);
  const lane = new THREE.Mesh(laneGeometry, makePulseMaterial(palette.gold));
  lane.rotation.y = Math.PI / 4;
  lane.renderOrder = 1;
  lane.visible = false;
  const hint = label(" ", { color: palette.ink, background: palette.paper, border: palette.ink, size: 0.3 });
  hint.visible = false;
  hint.renderOrder = 9;
  addAll(site, wahyu, hover, lane, hint);
  const plaques = createPlaques(site, palette);

  const layer: SceneLayer = {
    plan: null,
    built: [],
    pieces: null,
    shed: null,
    scenery: null,
    crates: new Map<string, CrateMesh>(),
  };

  const place = (plan: Plan) => {
    layer.built.forEach(dropObject);
    layer.crates.forEach(dropObjectForPlace);
    layer.crates.clear();
    const scenery = buildScenery(specification, palette);
    const floor = buildFloor(specification, labels, palette, plan.textScale);
    const pieces = buildPieces(specification, labels, plan, palette);
    const shed = buildShed(specification, labels, plan, palette);
    addAll(site, scenery.group, floor.group, pieces.group, shed.group);
    Object.assign(layer, {
      plan,
      built: [scenery.group, floor.group, pieces.group, shed.group],
      pieces,
      shed,
      scenery,
    });
    hint.userData.k = plan.textScale;
    plaques.place(plan);
  };

  /** A site point in world space (for effects added to the stage root). */
  const world = (point: THREE.Vector3) => site.localToWorld(point.clone());

  const tick = (deltaSeconds: number, elapsed: number) => {
    layer.scenery?.tick(elapsed);
    layer.shed?.tick(deltaSeconds, elapsed);
    plaques.tick(deltaSeconds, elapsed);
  };

  return { site, wahyu, hover, lane, hint, plaques, layer, palette, place, world, tick };
}

export type Scene = ReturnType<typeof buildScene>;
