import * as THREE from "three";
import { forEach, includes, map } from "lodash-es";
import { makeFigure, makeMarker } from "../engine";
import type { IsoStage } from "../engine";
import { buildField } from "./field";
import { SITE_TURN } from "./layout";
import { keyOf } from "./order";
import { makePanel } from "./panel";
import { makeStake } from "./pans";
import { createPath } from "./path";
import type { Plan } from "./plan";
import { inWindow } from "./rules";
import { buildScenery } from "./scenery";
import { flagSign, type Measure } from "./signs";
import { dropObject, label } from "./sprites";
import type { Labels, Pan, Spec } from "./types";
import { createWalker } from "./walker";

/**
 * Builds the salt field of one level (turned so the sea lies behind it):
 * the scenery, the field and its path cord, Nurul's tally board, Pak
 * Rasyid with his garu, Nurul by her board and Mas Hasan by his stakes,
 * the hover and hint rings, and the signs of stakes beyond the edge.
 */
export function buildScene(stage: IsoStage, plan: Plan, spec: Spec, labels: Labels, measure: Measure) {
  const { palette, root } = stage;
  const f = plan.frame;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(plan, palette);
  const field = buildField(plan, spec, labels, palette);
  const path = createPath(palette, f);
  const panel = makePanel(palette, plan.ui, plan.board);
  panel.group.position.set(plan.boardAt.x, plan.boardAt.y, plan.boardAt.z);
  const walker = createWalker(palette, 0.55);
  const nurul = makeFigure(palette.soga, palette.gold);
  nurul.scale.setScalar(0.62);
  nurul.position.set(plan.people.nurul.x, 0, plan.people.nurul.z);
  const hasan = makeFigure(palette.inkSoft, palette.paper);
  hasan.scale.setScalar(0.62);
  hasan.position.set(plan.people.hasan.x, 0, plan.people.hasan.z);
  const hover = makeMarker(palette.ink, 0.42);
  const hint = makeMarker(palette.gold, 0.5);
  hover.visible = false;
  hint.visible = false;
  site.add(scenery.group, field.group, path.group, panel.group, walker.group, nurul, hasan, hover, hint);
  const held = { signs: new THREE.Group(), flags: [] as string[] };
  site.add(held.signs);

  /** Where a pan lies (site frame): inside the window, or on the faded strip / far away. */
  const panPoint = (p: Pan) => (inWindow(f.rows, f.cols, p) ? new THREE.Vector3(f.x(p[1]), 0, f.z(p[0])) : field.ghostAt(p));

  const ringAt = (ring: THREE.Mesh, p: Pan | null) => {
    ring.visible = !!p;
    if (p) ring.position.copy(panPoint(p)).setY(0.03);
  };

  /** Mas Hasan's stakes: flags on pans inside the window, signs on a stake for pans beyond it (he stays by the board). */
  const setFlags = (pans: Pan[]) => {
    const keys = map(pans, keyOf);
    if (keys.join("|") === held.flags.join("|")) return;
    held.flags = keys;
    forEach(field.pieces, (piece) => piece.setFlag(includes(keys, keyOf(piece.pan))));
    // Stakes share the pans' geometry and materials: only the sign sprites are freed.
    [...held.signs.children].forEach((o) => (o instanceof THREE.Sprite ? dropObject(o) : o.removeFromParent()));
    const signs = map(pans, (p) => flagSign(spec, labels, f, measure, plan.axisSize, p));
    forEach(signs, (s) => {
      if (!s) return;
      const stake = makeStake(field.kit);
      stake.position.set(s.x, 0, s.z);
      held.signs.add(stake);
      if (!s.text) return;
      const sprite = label(s.text, { color: palette.ink, background: palette.paper, border: palette.soga, size: plan.axisSize });
      sprite.position.set(s.x, s.y, s.z);
      held.signs.add(sprite);
    });
  };

  const tick = (dt: number, elapsed: number) => {
    scenery.tick(dt, elapsed);
    field.tick(dt);
    walker.tick(dt);
    hint.rotation.z = elapsed * 0.8;
    nurul.rotation.y = 0.4 + Math.sin(elapsed * 0.7) * 0.2;
    hasan.rotation.y = Math.sin(elapsed * 0.5) * 0.4;
  };

  return { site, plan, palette, field, path, panel, walker, panPoint, setFlags, tick, hover: (p: Pan | null) => ringAt(hover, p), hint: (p: Pan | null) => ringAt(hint, p) };
}

export type Scene = ReturnType<typeof buildScene>;
