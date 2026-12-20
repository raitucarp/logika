import * as THREE from "three";
import { match } from "ts-pattern";
import { pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import type { Item, Tone } from "./ribbon-types";
import { WOOD } from "./door-kit";
import { rowCentres } from "./layout";
import { type Plan } from "./plan";
import { GAP } from "./plan-rows";
import { label } from "./sprites";

export interface BoardLookContext {
  paper: GamePalette["paper"];
  nila: GamePalette["nila"];
  ink: GamePalette["ink"];
  soga: GamePalette["soga"];
  inkSoft: GamePalette["inkSoft"];
  paperDeep: GamePalette["paperDeep"];
  gold: GamePalette["gold"];
  textSize: Plan["textSize"];
  yOf: (screenY: number) => number;
}

export const createBoardLook = ({
  paper,
  nila,
  ink,
  soga,
  inkSoft,
  paperDeep,
  gold,
  textSize,
  yOf,
}: BoardLookContext) => {
  const look = (tone: Tone): TextSpriteOptions => {
    const whenMain = () => ({ color: paper, background: nila, border: ink });
    const whenPlain = () => ({ color: ink, background: paper, border: soga });
    const whenTile = () => ({ color: ink, background: "#e6cc98", border: WOOD });
    const whenSlot = () => ({ color: ink, background: paper, border: ink });
    const whenEmpty = () => ({ color: inkSoft, background: paperDeep, border: inkSoft });
    const whenStart = () => ({ color: paper, background: soga, border: ink });
    const whenChip = () => ({ color: ink, background: paper, border: nila });
    const whenRepeat = () => ({ color: ink, background: gold, border: ink });
    const whenWait = () => ({ color: inkSoft, background: paperDeep });
    const whenTurn = () => ({ color: inkSoft });
    const whenTail = () => ({ color: ink });
    return match(tone)
      .with("main", whenMain)
      .with("plain", whenPlain)
      .with("tile", whenTile)
      .with("slot", whenSlot)
      .with("empty", whenEmpty)
      .with("start", whenStart)
      .with("chip", whenChip)
      .with("repeat", whenRepeat)
      .with("bad", whenStart)
      .with("wait", whenWait)
      .with("turn", whenTurn)
      .with("tail", whenTail)
      .exhaustive();
  };

  const make = ({ text, tone, pick }: Item) => {
    const sprite = label(text, { ...look(tone), size: textSize });
    return pick ? pickable(sprite, { ...pick }) : sprite;
  };

  /** Lays a row of sprites (centred cells) at screen height sy. */
  const lay = (sprites: THREE.Sprite[], cells: number[], screenY: number) => {
    const setPosition = (x: number, index: number) => sprites[index]?.position.set(x, yOf(screenY), 0.1);
    return rowCentres(cells, GAP).forEach(setPosition);
  };

  return { look, make, lay };
};
