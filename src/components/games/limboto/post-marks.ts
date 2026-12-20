import * as THREE from "three";
import { map, range } from "lodash-es";
import { pickable } from "../engine";
import type { GamePalette } from "../engine";
import { type MarkLook } from "./looks";
import { LABEL_Z, SIZE, type Plan } from "./plan";
import { hitBox, label } from "./sprites";
import type { TextSpriteOptions } from "../engine/text-sprite";

export interface PostMarksContext {
  styles: Record<MarkLook, TextSpriteOptions>;
  markY: Plan["markY"];
  right: Plan["right"];
  markSpacing: Plan["markSpacing"];
  id: string;
  count: Plan["count"];
  more: string;
  inkSoft: GamePalette["inkSoft"];
}

export const createPostMarks = ({ styles, markY, right, markSpacing, id, count, more, inkSoft }: PostMarksContext) => {
  const style = (look: MarkLook) => ({ ...styles[look], size: SIZE.mark });

  const createMark = (index: number) => {
    const sprite = label(" ", style("dry"));
    sprite.position.set(0.36, markY(index), LABEL_Z);
    const hit = hitBox(right + 0.25, markSpacing * 0.94, 0.7);
    hit.position.x = (right - 0.25) / 2;
    const holder = pickable(new THREE.Group(), { mark: { post: id, index } });
    holder.position.set(0, markY(index) - markSpacing * 0.47, 0);
    holder.add(hit);
    return { sprite, holder, text: "", look: "dry" };
  };

  const marks = map(range(count), createMark);

  const createDot = (y: number) => {
    const sprite = label(more, { color: inkSoft, size: SIZE.mark });
    sprite.position.set(0, y, LABEL_Z);
    return sprite;
  };

  const dots = map([markY(-0.55), markY(count - 0.45)], createDot);

  return { style, marks, dots };
};
