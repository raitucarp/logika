import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import type { ButtonId, PanelPlan, Piece } from "./panel-plan";
import type { KeyId } from "./panel-plan-rows";
import { SIZE } from "./plan";
import { label, retext, scaleText } from "./sprites";
import type { RuleWords } from "./types";
import { addAll } from "@/lib/three-add";
import { piece } from "./panel-helpers";

interface HasKeyIdInput {
  id: KeyId;
}

interface Button {
  id: ButtonId;
}

interface TickPanelPartInput {
  tick: ((deltaSeconds: number) => void) | ((deltaSeconds: number) => void) | ((deltaSeconds: number) => void);
}

/**
 * The panel on the mat in front of the rows: rule cards (lontar-like
 * leaves with the rule written on them), the keypad of carved wooden keys
 * and the buttons. Every piece presses down when clicked and lifts when
 * hovered; a crossed card shows a big ✗; the Hitung button glows while
 * Amaq Jamil offers to count.
 */

export type Look = "plain" | "on" | "crossed" | "off";

interface Words {
  readonly cards: RuleWords[];
  readonly button: (id: ButtonId) => string;
  readonly cross: string;
}

export function makePanel(plan: PanelPlan, textScale: number, palette: GamePalette, words: Words) {
  const { inkSoft, soga, gold, paper, nila, clay, sage } = palette;
  const group = new THREE.Group();
  const createCard = (otherPiece: Piece<number>) => {
    const { id } = otherPiece;
    const card = words.cards[id];
    const texts = [
      { text: card.sign, size: SIZE.card, ink: palette.ink },
      ...(card.sub ? [{ text: card.sub, size: SIZE.sub, ink: inkSoft }] : []),
    ];
    const cardPiece = piece(otherPiece, { card: id }, "#efdca8", texts, textScale);
    const cross = label(words.cross, { color: soga, size: SIZE.card * 2 });
    cross.position.y = 0.3;
    cross.visible = false;
    cardPiece.group.add(cross);
    return {
      ...cardPiece,
      setLook: (look: Look) => {
        cross.visible = look === "crossed";
        cardPiece.setColor(
          match(look).with("on", constant(gold)).with("crossed", constant("#b9ab90")).otherwise(constant("#efdca8"))
        );
      },
    };
  };
  const cards = map(plan.cards, createCard);
  const createKey = (otherPiece: Piece<KeyId>) => {
    const { id } = otherPiece;
    const isAction = id === "a" || id === "b";
    const color = match(id)
      .when(constant(id === "disp"), constant(paper))
      .when(constant(isAction), constant(nila))
      .otherwise(constant("#c9a46a"));
    const ink = isAction ? paper : palette.ink;
    const keyPiece = piece(
      otherPiece,
      id === "disp" ? {} : { key: id },
      color,
      [{ text: " ", size: SIZE.key, ink }],
      textScale
    );
    if (id === "disp") keyPiece.group.userData.pick = false;
    const shown = { text: "" };
    return {
      id,
      ...keyPiece,
      setText: (text: string) => {
        if (text === shown.text) return;
        shown.text = text;
        retext(keyPiece.sprites[0], text, { color: ink, size: SIZE.key });
      },
    };
  };
  const keys = map(plan.keys, createKey);
  const createButton = (otherPiece: Piece<ButtonId>) => {
    const { id, depth } = otherPiece;
    const color = match(id).with("count", constant(clay)).with("serve", constant(sage)).otherwise(constant(nila));
    const buttonPiece = piece(
      otherPiece,
      { button: id },
      color,
      [{ text: words.button(id), size: SIZE.button, ink: paper }],
      textScale
    );
    const glow = makeMarker(gold, Math.max(otherPiece.width, depth) * 0.62);
    glow.visible = false;
    buttonPiece.group.add(glow);
    return { id, ...buttonPiece, setGlow: (isOn: boolean) => (glow.visible = isOn) };
  };
  const buttons = map(plan.buttons, createButton);
  addAll(group, ...map(cards, "group"), ...map(keys, "group"), ...map(buttons, "group"));
  scaleText(group, textScale);
  const key = (id: KeyId) => {
    const hasKeyId = (key: HasKeyIdInput) => key.id === id;
    return keys.find(hasKeyId);
  };
  const button = (id: ButtonId) => {
    const hasButtonId = (button: Button) => button.id === id;
    return buttons.find(hasButtonId);
  };
  const tick = (deltaSeconds: number) => {
    const tickPanelPart = ({ tick }: TickPanelPartInput) => tick(deltaSeconds);
    return [...cards, ...keys, ...buttons].forEach(tickPanelPart);
  };
  return { group, cards, keys, buttons, key, button, tick };
}

export type Panel = ReturnType<typeof makePanel>;
export type { Look as CardLook };
