import * as THREE from "three";
import { map } from "lodash-es";
import { EASE, makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { at, STREET_YAW, type Layout } from "./layout";
import { makeBhaga, makeNgadhu, makeParts, makeSao, woeInk } from "./ngada";
import { hitBox, retext, sign, SIZE, txt } from "./sprites";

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
  plot: number;
  group: THREE.Group;
  body: THREE.Group;
  title: THREE.Sprite;
  /** Show the house (with its class sign) or the bare plot. */
  set: (title: string | null) => void;
}

function makeStake(n: number, palette: GamePalette, ui: number, tagY: number) {
  const stake = new THREE.Group();
  const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.55, 6), makeRisoMaterial({ color: "#8a5a36" })));
  post.position.y = 0.27;
  const tag = sign(String(n), { color: palette.ink, background: palette.paper, border: palette.inkSoft, size: txt(SIZE.stake, ui) }, 6);
  tag.position.y = tagY;
  stake.add(post, tag);
  return stake;
}

export function buildHouses(layout: Layout, palette: GamePalette, tween: Tweener, ui: number): HouseView[] {
  const parts = makeParts();
  const phone = layout.phone;
  const size = txt(SIZE.title, ui);
  return map(Array.from({ length: layout.plots }), (_, i) => {
    const ink = woeInk(palette, i);
    const group = pickable(new THREE.Group(), { plot: i });
    group.position.copy(layout.plot(i));
    const pad = makeBlock(2.3, 0.05, 1.55, { color: PAVING, halftone: 0.35, grid: true }, 0.05);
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
    const stake = makeStake(i + 1, palette, ui, phone?.stakeY ?? 0.72);
    stake.position.copy(phone?.stakeAt ?? at(1.5, -0.55));
    const yard = hitBox(3.0, 0.06, 1.1);
    yard.rotation.y = STREET_YAW;
    yard.position.add(at(0, 1.45));
    const title = sign(" ", { color: palette.paper, background: ink, size });
    title.position.copy(phone?.signAt ?? at(0, 0, SIGN_Y));
    const hit = hitBox(2.4, 2.6, 1.5);
    hit.rotation.y = STREET_YAW;
    group.add(pad, body, stake, title, hit, yard);
    const seen = { title: "", built: false };

    const set = (text: string | null) => {
      const built = text !== null;
      if (text && text !== seen.title) retext(title, text, { color: palette.paper, background: ink, border: palette.ink, size });
      seen.title = text ?? "";
      title.visible = built;
      if (built === seen.built) return;
      seen.built = built;
      if (built) {
        body.visible = true;
        body.scale.y = 0.01;
        void tween.to(body.scale, { y: 1 }, 0.45, EASE.outBack);
        return;
      }
      void tween.to(body.scale, { y: 0.01 }, 0.3, EASE.inOutCubic).then(() => {
        body.visible = seen.built;
      });
    };
    return { plot: i, group, body, title, set };
  });
}
