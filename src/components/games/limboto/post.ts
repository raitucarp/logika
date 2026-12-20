import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeWaterMaterial } from "../engine";
import type { GamePalette } from "../engine";
import { addAll } from "@/lib/three-add";
import { looks, type MarkLook } from "./looks";
import { BOARD_Z, LABEL_Z, SIZE, type Plan } from "./plan";
import { label, retext } from "./sprites";
import { createPostMarks } from "./post-marks";
import { createPostFrame } from "./post-frame";
const MUD = "#7a5a3c";

export function makePost(id: string, index: number, plan: Plan, palette: GamePalette, more: string) {
  const { paper, ink, nila, gold, soga, inkSoft } = palette;
  const { markSpacing, yTop, textScale, count, markY, right, tagX, tagY } = plan;
  const styles = looks(palette);
  const group = new THREE.Group();
  const base = makeBlock(1.25, 0.16, 1.15, { color: "#8a6a48", halftone: 0.4 }, 0.05);
  base.position.y = -0.05;
  const board = makeBlock(0.3, yTop + 0.5, 0.12, { color: paper, halftone: 0.2 }, 0.03);
  board.position.set(0, 0.05, BOARD_Z);
  const { ticks, poles } = createPostFrame({ ink, nila, markY, count, yTop });
  const pointer = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.26, 4).rotateZ(-Math.PI / 2),
    makeRisoMaterial({ color: gold, halftone: 0.2 })
  );
  const mud = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 1, 0.03).translate(0, 0.5, 0),
    makeRisoMaterial({ color: MUD, halftone: 0.5 })
  );
  mud.position.set(0, 0.11, BOARD_Z + 0.075);
  const column = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 1, 0.62).translate(0, 0.5, 0),
    makeRisoMaterial({ color: nila, halftone: 0.25, transparent: true, opacity: 0.42 })
  );
  column.position.y = 0.11;
  const surface = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2),
    makeWaterMaterial(nila, palette.water, 0.9)
  );
  const ringGeometry = new THREE.TorusGeometry(0.5, 0.035, 6, 4).rotateZ(Math.PI / 4).rotateX(Math.PI / 2);
  const rope = new THREE.Mesh(ringGeometry, makeRisoMaterial({ color: soga, halftone: 0.2 }));
  const stainMaterial = makeRisoMaterial({ color: "#41513a", halftone: 0.3, transparent: true, opacity: 0.75 });
  const createStain = () => new THREE.Mesh(ringGeometry, stainMaterial);
  const stains = map(range(6), createStain);
  const { style, marks, dots } = createPostMarks({ styles, markY, right, markSpacing, id, count, more, inkSoft });
  const tagStyle = { color: paper, background: nila, border: ink, size: SIZE.tag };
  const ropeStyle = { color: ink, background: paper, border: soga, size: SIZE.tag };
  const [waterTag, ropeTag] = [label(" ", tagStyle), label(" ", ropeStyle)];
  waterTag.position.set(tagX(index), tagY, LABEL_Z);
  const scalePostLabel = ({ scale, userData }: THREE.Sprite) => {
    scale.multiplyScalar(textScale);
    userData.k = textScale;
  };
  [...map(marks, "sprite"), ...dots, waterTag, ropeTag].forEach(scalePostLabel);
  addAll(
    group,
    base,
    board,
    ...map(ticks, "age"),
    ...map(ticks, "drop"),
    pointer,
    mud,
    column,
    surface,
    ...poles,
    rope,
    ...stains
  );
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

  const setStains = (yValues: number[]) => {
    const placeStain = (stain: THREE.Mesh<THREE.TorusGeometry, THREE.MeshStandardMaterial>, index: number) => {
      stain.visible = index < yValues.length;
      stain.position.y = yValues[index] ?? 0;
    };
    return stains.forEach(placeStain);
  };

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
