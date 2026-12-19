import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeWaterMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { looks, type MarkLook } from "./looks";
import { BOARD_Z, LABEL_Z, SIZE, type Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";

/**
 * One gauge station: a white post with its ticks and fraction labels (right),
 * a water drop on every wet tick (wet is shown by shape as well as colour),
 * Om Ilyas's gold pointer, the dark band below mark 0 (the dry-season line),
 * a sight column of lake water between four bamboo poles, the flood rope and
 * the mud lines as square rings, the water tag above the post, the rope tag
 * to the left, and a sign where the post goes on. Heights ease every frame.
 */

const BAMBOO = "#b9a05a";
const MUD = "#7a5a3c";

export function makePost(id: string, index: number, plan: Plan, palette: GamePalette, more: string) {
  const { paper, ink, nila, gold, soga, inkSoft } = palette;
  const { g, yTop, k, count, markY, right, tagX, tagY } = plan;
  const styles = looks(palette);
  const group = new THREE.Group();
  const base = makeBlock(1.25, 0.16, 1.15, { color: "#8a6a48", halftone: 0.4 }, 0.05);
  base.position.y = -0.05;
  const board = makeBlock(0.3, yTop + 0.5, 0.12, { color: paper, halftone: 0.2 }, 0.03);
  board.position.set(0, 0.05, BOARD_Z);
  const [tickGeo, tickMat] = [new THREE.BoxGeometry(0.36, 0.035, 0.04), makeRisoMaterial({ color: ink, halftone: 0.1 })];
  const [dropGeo, dropMat] = [new THREE.SphereGeometry(0.07, 10, 8).scale(1, 1.35, 1), makeRisoMaterial({ color: nila, halftone: 0.2 })];
  const ticks = map(range(count), (index) => {
    const mesh = new THREE.Mesh(tickGeo, tickMat);
    mesh.position.set(0, markY(index), BOARD_Z + 0.08);
    const drop = new THREE.Mesh(dropGeo, dropMat);
    drop.position.set(0.22, markY(index), BOARD_Z + 0.1);
    return { t: mesh, drop };
  });
  const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 4).rotateZ(-Math.PI / 2), makeRisoMaterial({ color: gold, halftone: 0.2 }));
  const mud = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1, 0.03).translate(0, 0.5, 0), makeRisoMaterial({ color: MUD, halftone: 0.5 }));
  mud.position.set(0, 0.11, BOARD_Z + 0.075);
  const column = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 1, 0.62).translate(0, 0.5, 0),
    makeRisoMaterial({ color: nila, halftone: 0.25, transparent: true, opacity: 0.42 })
  );
  column.position.y = 0.11;
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2), makeWaterMaterial(nila, palette.water, 0.9));
  const [poleGeo, poleMat] = [new THREE.CylinderGeometry(0.035, 0.04, yTop + 0.4, 6).translate(0, (yTop + 0.4) / 2, 0), makeRisoMaterial({ color: BAMBOO, halftone: 0.4 })];
  const poles = map([[-1, -1], [1, -1], [-1, 1], [1, 1]], ([sx, sz]) => {
    const pole = shadowed(new THREE.Mesh(poleGeo, poleMat));
    pole.position.set(sx * 0.36, 0.05, sz * 0.36);
    return pole;
  });
  const ringGeo = new THREE.TorusGeometry(0.5, 0.035, 6, 4).rotateZ(Math.PI / 4).rotateX(Math.PI / 2);
  const rope = new THREE.Mesh(ringGeo, makeRisoMaterial({ color: soga, halftone: 0.2 }));
  const stainMat = makeRisoMaterial({ color: "#41513a", halftone: 0.3, transparent: true, opacity: 0.75 });
  const stains = map(range(6), () => new THREE.Mesh(ringGeo, stainMat));

  const style = (look: MarkLook) => ({ ...styles[look], size: SIZE.mark });
  const marks = map(range(count), (index) => {
    const sprite = label(" ", style("dry"));
    sprite.position.set(0.36, markY(index), LABEL_Z);
    const hit = hitBox(right + 0.25, g * 0.94, 0.7);
    hit.position.x = (right - 0.25) / 2;
    const holder = pickable(new THREE.Group(), { mark: { post: id, i: index } });
    holder.position.set(0, markY(index) - g * 0.47, 0);
    holder.add(hit);
    return { sprite, holder, text: "", look: "dry" };
  });
  const dots = map([markY(-0.55), markY(count - 0.45)], (y) => {
    const sprite = label(more, { color: inkSoft, size: SIZE.mark });
    sprite.position.set(0, y, LABEL_Z);
    return sprite;
  });
  const tagStyle = { color: paper, background: nila, border: ink, size: SIZE.tag };
  const ropeStyle = { color: ink, background: paper, border: soga, size: SIZE.tag };
  const [waterTag, ropeTag] = [label(" ", tagStyle), label(" ", ropeStyle)];
  waterTag.position.set(tagX(index), tagY, LABEL_Z);
  [...map(marks, "sprite"), ...dots, waterTag, ropeTag].forEach(({ scale, userData }) => {
    scale.multiplyScalar(k);
    userData.k = k;
  });
  addAll(group, base, board, ...map(ticks, "t"), ...map(ticks, "drop"), pointer, mud, column, surface, ...poles, rope, ...stains);
  addAll(group, ...map(marks, "sprite"), ...map(marks, "holder"), ...dots, waterTag, ropeTag);

  const now = { water: 0.12, waterGoal: 0.12, rope: 0, ropeGoal: 0, tags: { water: "", rope: "" } };

  const setMark = (index: number, text: string, look: MarkLook, isWet: boolean) => {
    const mark = marks[index];
    if (ticks[index]) ticks[index].drop.visible = isWet;
    if (!mark || (mark.text === text && mark.look === look)) return;
    Object.assign(mark, { text, look });
    retext(mark.sprite, text, style(look));
    mark.sprite.position.x = 0.36 + mark.sprite.scale.x / 2;
  };

  /** Om Ilyas's pointer beside the i-th mark (null: hidden). */
  const setAsk = (index: number | null) => {
    pointer.visible = index !== null;
    pointer.position.set(-0.48, markY(index ?? 0), BOARD_Z + 0.08);
  };

  const setWater = (y: number | null, tag: string) => {
    column.visible = surface.visible = waterTag.visible = y !== null;
    if (y !== null) now.waterGoal = y;
    if (tag === now.tags.water) return;
    now.tags.water = tag;
    retext(waterTag, tag, tagStyle);
  };

  const setRope = (y: number | null, tag: string | null) => {
    rope.visible = ropeTag.visible = y !== null;
    if (y !== null) now.ropeGoal = y;
    if (!tag || tag === now.tags.rope) return;
    now.tags.rope = tag;
    retext(ropeTag, tag, ropeStyle);
    ropeTag.position.x = -0.36 - ropeTag.scale.x / 2;
  };

  const setMud = (top: number | null) => {
    mud.visible = top !== null && top > 0.12;
    mud.scale.y = Math.max(0.01, (top ?? 0) - 0.11);
  };

  const setStains = (ys: number[]) => stains.forEach((stain, index) => {
    stain.visible = index < ys.length;
    stain.position.y = ys[index] ?? 0;
  });

  const tick = (deltaSeconds: number) => {
    const ease = 1 - Math.exp(-deltaSeconds * 6);
    now.water += (now.waterGoal - now.water) * ease;
    now.rope += (now.ropeGoal - now.rope) * ease;
    column.scale.y = Math.max(0.01, now.water - 0.11);
    surface.position.y = now.water + 0.005;
    rope.position.y = ropeTag.position.y = now.rope;
  };

  return { id, group, setMark, setAsk, setWater, setRope, setMud, setStains, tick };
}

export type Post = ReturnType<typeof makePost>;
