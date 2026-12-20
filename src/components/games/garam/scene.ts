import * as THREE from "three";
import { forEach, includes, map } from "lodash-es";
import { makeFigure, makeMarker } from "../engine";
import type { IsometricStage } from "../engine";
import { buildField } from "./field";
import { SITE_TURN } from "./layout";
import { keyOf } from "./order";
import { makePanel } from "./panel";
import { makeStake } from "./pans";
import { createPath } from "./path";
import type { Plan } from "./plan-types";
import { inWindow } from "./rules";
import { buildScenery } from "./scenery";
import { flagSign, type Measure } from "./signs";
import { dropObject, label } from "./sprites";
import type { Labels, Pan, Specification } from "./types";
import { createWalker } from "./walker";
import type { PanPiece } from "./pans";
import type { FlagSign } from "./signs";

interface SceneHeld {
  readonly signs: THREE.Group;
  flags: string[];
}

const removeSign = (child: THREE.Object3D) =>
  child instanceof THREE.Sprite ? dropObject(child) : child.removeFromParent();

/**
 * Builds the salt field of one level (turned so the sea lies behind it):
 * the scenery, the field and its path cord, Nurul's tally board, Pak
 * Rasyid with his garu, Nurul by her board and Mas Hasan by his stakes,
 * the hover and hint rings, and the signs of stakes beyond the edge.
 */
export function buildScene(
  stage: IsometricStage,
  plan: Plan,
  specification: Specification,
  labels: Labels,
  measure: Measure
) {
  const { ui, board, boardAt, people, axisSize } = plan;
  const { palette, root } = stage;
  const { frame } = plan;
  const site = new THREE.Group();
  site.rotation.y = SITE_TURN;
  root.add(site);

  const scenery = buildScenery(plan, palette);
  const field = buildField(plan, specification, labels, palette);
  const path = createPath(palette, frame);
  const panel = makePanel(palette, ui, board);
  panel.group.position.set(boardAt.x, boardAt.y, boardAt.z);
  const walker = createWalker(palette, 0.55);
  const nurul = makeFigure(palette.soga, palette.gold);
  nurul.scale.setScalar(0.62);
  nurul.position.set(people.nurul.x, 0, people.nurul.z);
  const hasan = makeFigure(palette.inkSoft, palette.paper);
  hasan.scale.setScalar(0.62);
  hasan.position.set(people.hasan.x, 0, people.hasan.z);
  const hover = makeMarker(palette.ink, 0.42);
  const hint = makeMarker(palette.gold, 0.5);
  hover.visible = false;
  hint.visible = false;
  site.add(scenery.group, field.group, path.group, panel.group, walker.group, nurul, hasan, hover, hint);
  const held: SceneHeld = { signs: new THREE.Group(), flags: [] };
  site.add(held.signs);

  /** Where a pan lies (site frame): inside the window, or on the faded strip / far away. */
  const panPoint = (pan: Pan) =>
    inWindow(frame.rows, frame.columns, pan)
      ? new THREE.Vector3(frame.x(pan[1]), 0, frame.z(pan[0]))
      : field.ghostAt(pan);

  const ringAt = (ring: THREE.Mesh, pan: Pan | null) => {
    ring.visible = !!pan;
    if (pan) ring.position.copy(panPoint(pan)).setY(0.03);
  };

  /** Mas Hasan's stakes: flags on pans inside the window, signs on a stake for pans beyond it (he stays by the board). */
  const setFlags = (pans: Pan[]) => {
    const keys = map(pans, keyOf);
    if (keys.join("|") === held.flags.join("|")) return;
    held.flags = keys;
    const setFlagPiece = ({ setFlag, pan }: PanPiece) => setFlag(includes(keys, keyOf(pan)));
    forEach(field.pieces, setFlagPiece);
    // Stakes share the pans' geometry and materials: only the sign sprites are freed.
    [...held.signs.children].forEach(removeSign);
    const createSign = (pan: Pan) => flagSign(specification, labels, frame, measure, axisSize, pan);
    const signs = map(pans, createSign);
    const addStake = (flagSign: FlagSign | null) => {
      if (!flagSign) return;
      const stake = makeStake(field.kit);
      stake.position.set(flagSign.x, 0, flagSign.z);
      held.signs.add(stake);
      if (!flagSign.text) return;
      const sprite = label(flagSign.text, {
        color: palette.ink,
        background: palette.paper,
        border: palette.soga,
        size: axisSize,
      });
      sprite.position.set(flagSign.x, flagSign.y, flagSign.z);
      held.signs.add(sprite);
    };
    forEach(signs, addStake);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    scenery.tick(deltaSeconds, elapsed);
    field.tick(deltaSeconds);
    walker.tick(deltaSeconds);
    hint.rotation.z = elapsed * 0.8;
    nurul.rotation.y = 0.4 + Math.sin(elapsed * 0.7) * 0.2;
    hasan.rotation.y = Math.sin(elapsed * 0.5) * 0.4;
  };

  return {
    site,
    plan,
    palette,
    field,
    path,
    panel,
    walker,
    panPoint,
    setFlags,
    tick,
    hover: (pan: Pan | null) => ringAt(hover, pan),
    hint: (pan: Pan | null) => ringAt(hint, pan),
  };
}

export type Scene = ReturnType<typeof buildScene>;
