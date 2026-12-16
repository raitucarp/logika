import { difference, includes } from "lodash-es";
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
const shownKind = (spec: Spec, i: number): string => {
  const s = spec.steps[i];
  return s?.kind === "choice" && i > 0 ? shownKind(spec, i - 1) : (s?.kind ?? "");
};

export function syncFloor(spec: Spec, labels: Labels, scene: Scene, state: SessionState, snap: boolean) {
  const plan = scene.layer.plan;
  const floor = scene.layer.floor;
  if (!floor || plan?.zone !== "floor") return;
  const p = plan as FloorPlan;
  const step = spec.steps[state.step];
  const pairing = shownKind(spec, state.step) === "parity";
  const c = state.claim;
  const t = FLOOR / c.m;
  const s = c.n * t;
  floor.setTiles(c.m, pairing && state.parF !== "unknown");
  floor.setSign(0, claimSign(labels, c));
  floor.setSign(1, state.revealed && !pairing ? countSign(labels, c) : null);

  const waitAt = (level: number): PanelPose => ({ x: p.wait.x - level * 0.06, y: level * (THICK + 0.02), z: p.wait.z - level * 0.06, s });
  const laidAt = (corner: Corner, level: number): PanelPose => ({ ...cornerAt(corner, s), y: level * THICK, s });
  const pose = (panel: Panel, value: PanelPose | null) => panel.setPose(value, snap);
  const { a, b } = scene.panels;
  a.setTiles(c.n, pairing && state.parP !== "unknown");
  b.setTiles(c.n, false);
  a.setLines(pairing && state.parP === "even");
  b.setLines(false);
  if (pairing) {
    pose(a, waitAt(0));
    pose(b, null);
  } else {
    pose(a, state.placed[0] !== undefined ? laidAt(state.placed[0], 0) : waitAt(0));
    pose(b, state.placed[1] !== undefined ? laidAt(state.placed[1], 1) : waitAt(state.placed[0] !== undefined ? 0 : 1));
  }

  const laid = !pairing && laidOpposite(state.placed);
  const os = overlapSide(c) * t;
  const bs = bareSide(c) * t;
  const bares = laid ? bareCorners(state.placed) : [];
  floor.square(floor.overlap, laid ? os : null);
  floor.bare.forEach((mesh, i) => {
    const corner = bares[i];
    const at = corner === undefined ? null : cornerAt(corner, bs);
    floor.square(mesh, at ? bs : null, at?.x, at?.z);
  });
  floor.setLines(pairing && state.parF === "even" ? FLOOR : null);
  floor.ring(floor.rings.overlap, laid && state.pickO ? os : null);
  const picked = state.pickB !== null && includes(bares, state.pickB) ? cornerAt(state.pickB, bs) : null;
  floor.ring(floor.rings.bare, picked ? bs : null, picked?.x, picked?.z);

  const h = state.done || state.busy ? null : state.hover;
  const layHover = step?.kind === "lay" && h?.corner !== undefined && !includes(state.placed, h.corner) ? h.corner : null;
  const ghost = layHover === null ? null : cornerAt(layHover, s);
  floor.setGhost(ghost ? s : null, ghost?.x, ghost?.z);
  floor.corners.show(step?.kind === "lay" && !state.done && state.placed.length < 2 ? difference(CORNERS, state.placed) : [], layHover);
  const region = step?.kind === "descend" && laid ? h?.region : undefined;
  const ringAt = region?.kind === "overlap" ? { s: os, x: 0, z: 0 } : region?.kind === "bare" ? { s: bs, ...cornerAt(region.corner, bs) } : null;
  const panelHot = pairing && h?.panel ? { s, x: p.wait.x, z: p.wait.z } : pairing && h?.floor ? { s: FLOOR, x: 0, z: 0 } : null;
  const hot = ringAt ?? panelHot;
  floor.ring(floor.rings.hover, hot ? hot.s : null, hot?.x, hot?.z);
}
