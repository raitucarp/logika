import * as THREE from "three";
import { map } from "lodash-es";
import { EASE, makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { at, STREET_YAW, type Layout } from "./layout";
import { makeBhaga, makeNgadhu, makeParts, makeSao, woeInk } from "./ngada";
import { hitBox, retext, sign, SIZE, otherText } from "./sprites";

/**
 * A plot of the stone plaza: a paved pad with a numbered stake, and the
 * Ngada house that stands on it while a kin group (one class) lives there,
 * together with that group's ngadhu and bhaga. The sign above the roof, in
 * the group's ikat colour, names the class by one of its members. The whole
 * plot (house and yard) is one generous click target.
 */

const PAVING = "#cbbd9c";
export const SIGN_Y = 3.0;

export interface HouseView {
  readonly plot: number;
  readonly group: THREE.Group;
  readonly body: THREE.Group;
  readonly title: THREE.Sprite;
  /** Show the house (with its class sign) or the bare plot. */
  readonly set: (title: string | null) => void;
}

function makeStake(plotNumber: number, palette: GamePalette, ui: number, tagY: number) {
  const { ink, paper, inkSoft } = palette;
  const stake = new THREE.Group();
  const post = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.55, 6), makeRisoMaterial({ color: "#8a5a36" }))
  );
  post.position.y = 0.27;
  const tag = sign(
    String(plotNumber),
    { color: ink, background: paper, border: inkSoft, size: otherText(SIZE.stake, ui) },
    6
  );
  tag.position.y = tagY;
  stake.add(post, tag);
  return stake;
}

export function buildHouses(layout: Layout, palette: GamePalette, tween: Tweener, ui: number): HouseView[] {
  const { to } = tween;
  const { paper } = palette;
  const { plots, plot, stakeY, stakeAt, signAt } = layout;
  const parts = makeParts();
  const size = otherText(SIZE.title, ui);
  const createBuildHouse = (_: unknown, index: number) => {
    const ink = woeInk(palette, index);
    const group = pickable(new THREE.Group(), { plot: index });
    group.position.copy(plot(index));
    const pad = makeBlock(2.3, 0.05, 1.55, { color: PAVING, halftone: 0.35, hasGrid: true }, 0.05);
    pad.rotation.y = STREET_YAW;
    const body = new THREE.Group();
    const sao = makeSao(palette, ink, parts);
    sao.rotation.y = STREET_YAW;
    const ngadhu = makeNgadhu(ink, parts);
    ngadhu.position.copy(at(-1.4, -0.25));
    const bhaga = makeBhaga(ink, parts);
    bhaga.position.copy(at(-1.25, 0.6));
    bhaga.rotation.y = STREET_YAW;
    body.add(sao, ngadhu, bhaga);
    const stake = makeStake(index + 1, palette, ui, stakeY);
    stake.position.copy(stakeAt);
    const yard = hitBox(3.0, 0.06, 1.1);
    yard.rotation.y = STREET_YAW;
    yard.position.add(at(0, 1.45));
    const title = sign(" ", { color: paper, background: ink, size });
    title.position.copy(signAt);
    const hit = hitBox(2.4, 2.6, 1.5);
    hit.rotation.y = STREET_YAW;
    group.add(pad, body, stake, title, hit, yard);
    const seen = { title: "", isBuilt: false };

    const set = (text: string | null) => {
      const isBuilt = text !== null;
      if (text && text !== seen.title)
        retext(title, text, { color: paper, background: ink, border: palette.ink, size });
      seen.title = text ?? "";
      title.visible = isBuilt;
      if (isBuilt === seen.isBuilt) return;
      seen.isBuilt = isBuilt;
      if (isBuilt) {
        body.visible = true;
        body.scale.y = 0.01;
        void to(body.scale, { y: 1 }, 0.45, EASE.outBack);
        return;
      }
      const setBodyVisible = () => {
        body.visible = seen.isBuilt;
      };
      void to(body.scale, { y: 0.01 }, 0.3, EASE.inOutCubic).then(setBodyVisible);
    };
    return { plot: index, group, body, title, set };
  };
  return map(Array.from({ length: plots }), createBuildHouse);
}
