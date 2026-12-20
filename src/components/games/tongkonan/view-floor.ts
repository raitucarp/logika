import { constant, difference, includes } from "lodash-es";
import { match } from "ts-pattern";
import { THICK, type Panel, type PanelPose } from "./panels";
import { type FloorPlan } from "./plan";
import { FLOOR } from "./plan-sizes";
import { bareCorners, CORNERS, isBack, isLeft, laidOpposite, overlapSide, bareSide, type Corner } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { claimSign, countSign } from "./text";
import type { Labels, Specification } from "./types";
import type * as THREE from "three";

interface WhenBareInput {
  corner: Corner;
}

/**
 * Keeps the floor zone in step with the state: the tiles (plain or paired),
 * the signs, both panels (waiting, laid, or the single panel of the
 * pairing), the overlap and bare-corner overlays, the halving lines, the
 * rings of picked pieces, the open corner marks while laying, and the
 * ghost panel or ring under the pointer.
 */

/** Centre of a square of side `s` pushed into a corner of the floor. */
export const cornerAt = (corner: Corner, side: number) => ({
  x: (isLeft(corner) ? -1 : 1) * (FLOOR / 2 - side / 2),
  z: (isBack(corner) ? -1 : 1) * (FLOOR / 2 - side / 2),
});

/** The kind of step the floor shows: a choice keeps the floor of the step before it. */
const shownKind = (specification: Specification, index: number): string => {
  const step = specification.steps[index];
  return step?.kind === "choice" && index > 0 ? shownKind(specification, index - 1) : (step?.kind ?? "");
};

const whenPairingAndFloor = () => ({ overlapLength: FLOOR, x: 0, z: 0 });

export function synchronizeFloor(
  specification: Specification,
  labels: Labels,
  scene: Scene,
  state: SessionState,
  shouldSnap: boolean
) {
  const { layer, panels } = scene;
  const { plan, floor } = layer;
  if (!floor || plan?.zone !== "floor") return;
  const currentPlan: FloorPlan = plan;
  const step = specification.steps[state.step];
  const isPairing = shownKind(specification, state.step) === "parity";
  const { claim } = state;
  const tileLength = FLOOR / claim.floorSide;
  const panelLength = claim.panelSide * tileLength;
  floor.setTiles(claim.floorSide, isPairing && state.floorParity !== "unknown");
  floor.setSign(0, claimSign(labels, claim));
  floor.setSign(1, state.isRevealed && !isPairing ? countSign(labels, claim) : null);

  const waitAt = (level: number): PanelPose => ({
    x: currentPlan.wait.x - level * 0.06,
    y: level * (THICK + 0.02),
    z: currentPlan.wait.z - level * 0.06,
    side: panelLength,
  });
  const laidAt = (corner: Corner, level: number): PanelPose => ({
    ...cornerAt(corner, panelLength),
    y: level * THICK,
    side: panelLength,
  });
  const pose = ({ setPose }: Panel, value: PanelPose | null) => setPose(value, shouldSnap);
  const { first, second } = panels;
  first.setTiles(claim.panelSide, isPairing && state.panelParity !== "unknown");
  second.setTiles(claim.panelSide, false);
  first.setLines(isPairing && state.panelParity === "even");
  second.setLines(false);
  if (isPairing) {
    pose(first, waitAt(0));
    pose(second, null);
  } else {
    pose(first, state.placed[0] !== undefined ? laidAt(state.placed[0], 0) : waitAt(0));
    pose(
      second,
      state.placed[1] !== undefined ? laidAt(state.placed[1], 1) : waitAt(state.placed[0] !== undefined ? 0 : 1)
    );
  }

  const isLaid = !isPairing && laidOpposite(state.placed);
  const overlapLength = overlapSide(claim) * tileLength;
  const bareLength = bareSide(claim) * tileLength;
  const bares = isLaid ? bareCorners(state.placed) : [];
  floor.square(floor.overlap, isLaid ? overlapLength : null);
  const placeBareSquare = (mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>, index: number) => {
    const corner = bares[index];
    const at = corner === undefined ? null : cornerAt(corner, bareLength);
    floor.square(mesh, at ? bareLength : null, at?.x, at?.z);
  };
  floor.bare.forEach(placeBareSquare);
  floor.setLines(isPairing && state.floorParity === "even" ? FLOOR : null);
  floor.ring(floor.rings.overlap, isLaid && state.isPickingOverlap ? overlapLength : null);
  const picked =
    state.pickedCorner !== null && includes(bares, state.pickedCorner)
      ? cornerAt(state.pickedCorner, bareLength)
      : null;
  floor.ring(floor.rings.bare, picked ? bareLength : null, picked?.x, picked?.z);

  const target = state.isDone || state.isBusy ? null : state.hover;
  const layHover =
    step?.kind === "lay" && target?.corner !== undefined && !includes(state.placed, target.corner)
      ? target.corner
      : null;
  const ghost = layHover === null ? null : cornerAt(layHover, panelLength);
  floor.setGhost(ghost ? panelLength : null, ghost?.x, ghost?.z);
  floor.corners.show(
    step?.kind === "lay" && !state.isDone && state.placed.length < 2 ? difference(CORNERS, state.placed) : [],
    layHover
  );
  const region = step?.kind === "descend" && isLaid ? target?.region : undefined;
  const whenOverlap = () => ({ overlapLength, x: 0, z: 0 });
  const whenBare = ({ corner }: WhenBareInput) => ({ overlapLength: bareLength, ...cornerAt(corner, bareLength) });
  const ringAt = match(region)
    .with({ kind: "overlap" }, whenOverlap)
    .with({ kind: "bare" }, whenBare)
    .otherwise(constant(null));
  const checkPairingAndPanel = () => isPairing && target?.panel;
  const whenPairingAndPanel = () => ({ overlapLength: panelLength, x: currentPlan.wait.x, z: currentPlan.wait.z });
  const checkPairingAndFloor = () => isPairing && target?.floor;
  const panelHot = match(isPairing)
    .when(checkPairingAndPanel, whenPairingAndPanel)
    .when(checkPairingAndFloor, whenPairingAndFloor)
    .otherwise(constant(null));
  const hot = ringAt ?? panelHot;
  floor.ring(floor.rings.hover, hot ? hot.overlapLength : null, hot?.x, hot?.z);
}
