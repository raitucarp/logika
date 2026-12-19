import { difference, includes } from "lodash-es";
import { match } from "ts-pattern";
import { THICK, type Panel, type PanelPose } from "./panels";
import { FLOOR, type FloorPlan } from "./plan";
import { bareCorners, CORNERS, isBack, isLeft, laidOpposite, overlapSide, bareSide, type Corner } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { claimSign, countSign } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the floor zone in step with the state: the tiles (plain or paired),
 * the signs, both panels (waiting, laid, or the single panel of the
 * pairing), the overlap and bare-corner overlays, the halving lines, the
 * rings of picked pieces, the open corner marks while laying, and the
 * ghost panel or ring under the pointer.
 */

/** Centre of a square of side `s` pushed into a corner of the floor. */
export const cornerAt = (c: Corner, s: number) => ({ x: (isLeft(c) ? -1 : 1) * (FLOOR / 2 - s / 2), z: (isBack(c) ? -1 : 1) * (FLOOR / 2 - s / 2) });

/** The kind of step the floor shows: a choice keeps the floor of the step before it. */
const shownKind = (spec: Spec, index: number): string => {
  const step = spec.steps[index];
  return step?.kind === "choice" && index > 0 ? shownKind(spec, index - 1) : (step?.kind ?? "");
};

export function syncFloor(spec: Spec, labels: Labels, scene: Scene, state: SessionState, shouldSnap: boolean) {
  const { layer, panels } = scene;
  const { plan, floor } = layer;
  if (!floor || plan?.zone !== "floor") return;
  const p: FloorPlan = plan;
  const step = spec.steps[state.step];
  const isPairing = shownKind(spec, state.step) === "parity";
  const { claim } = state;
  const t = FLOOR / claim.m;
  const s = claim.n * t;
  floor.setTiles(claim.m, isPairing && state.parF !== "unknown");
  floor.setSign(0, claimSign(labels, claim));
  floor.setSign(1, state.isRevealed && !isPairing ? countSign(labels, claim) : null);

  const waitAt = (level: number): PanelPose => ({ x: p.wait.x - level * 0.06, y: level * (THICK + 0.02), z: p.wait.z - level * 0.06, s });
  const laidAt = (corner: Corner, level: number): PanelPose => ({ ...cornerAt(corner, s), y: level * THICK, s });
  const pose = ({ setPose }: Panel, value: PanelPose | null) => setPose(value, shouldSnap);
  const { a, b } = panels;
  a.setTiles(claim.n, isPairing && state.parP !== "unknown");
  b.setTiles(claim.n, false);
  a.setLines(isPairing && state.parP === "even");
  b.setLines(false);
  if (isPairing) {
    pose(a, waitAt(0));
    pose(b, null);
  } else {
    pose(a, state.placed[0] !== undefined ? laidAt(state.placed[0], 0) : waitAt(0));
    pose(b, state.placed[1] !== undefined ? laidAt(state.placed[1], 1) : waitAt(state.placed[0] !== undefined ? 0 : 1));
  }

  const isLaid = !isPairing && laidOpposite(state.placed);
  const os = overlapSide(claim) * t;
  const bs = bareSide(claim) * t;
  const bares = isLaid ? bareCorners(state.placed) : [];
  floor.square(floor.overlap, isLaid ? os : null);
  floor.bare.forEach((mesh, index) => {
    const corner = bares[index];
    const at = corner === undefined ? null : cornerAt(corner, bs);
    floor.square(mesh, at ? bs : null, at?.x, at?.z);
  });
  floor.setLines(isPairing && state.parF === "even" ? FLOOR : null);
  floor.ring(floor.rings.overlap, isLaid && state.isPickingO ? os : null);
  const picked = state.pickB !== null && includes(bares, state.pickB) ? cornerAt(state.pickB, bs) : null;
  floor.ring(floor.rings.bare, picked ? bs : null, picked?.x, picked?.z);

  const target = state.isDone || state.isBusy ? null : state.hover;
  const layHover = step?.kind === "lay" && target?.corner !== undefined && !includes(state.placed, target.corner) ? target.corner : null;
  const ghost = layHover === null ? null : cornerAt(layHover, s);
  floor.setGhost(ghost ? s : null, ghost?.x, ghost?.z);
  floor.corners.show(step?.kind === "lay" && !state.isDone && state.placed.length < 2 ? difference(CORNERS, state.placed) : [], layHover);
  const region = step?.kind === "descend" && isLaid ? target?.region : undefined;
  const ringAt = match(region)
      .with({ kind: "overlap" }, () => ({ s: os, x: 0, z: 0 }))
      .with({ kind: "bare" }, ({ corner }) => ({ s: bs, ...cornerAt(corner, bs) }))
      .otherwise(() => null);
  const panelHot = match(isPairing)
    .when(() => isPairing && target?.panel, () => ({ s, x: p.wait.x, z: p.wait.z }))
    .when(() => isPairing && target?.floor, () => ({ s: FLOOR, x: 0, z: 0 }))
    .otherwise(() => null);
  const hot = ringAt ?? panelHot;
  floor.ring(floor.rings.hover, hot ? hot.s : null, hot?.x, hot?.z);
}
