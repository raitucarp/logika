import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeMarker, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { ButtonId, KeyId, PanelPlan, Piece } from "./panel-plan";
import { SIZE, SZ } from "./plan";
import { hitBox, label, retext, scaleText } from "./sprites";
import type { RuleWords } from "./types";
import { addAll } from "@/lib/three-add";

/**
 * The panel on the mat in front of the rows: rule cards (lontar-like
 * leaves with the rule written on them), the keypad of carved wooden keys
 * and the buttons. Every piece presses down when clicked and lifts when
 * hovered; a crossed card shows a big ✗; the Hitung button glows while
 * Amaq Jamil offers to count.
 */

type Look = "plain" | "on" | "crossed" | "off";

function piece<Id>(otherPiece: Piece<Id>, data: Record<string, unknown>, color: string, texts: { readonly text: string; readonly size: number; readonly ink: string }[], k: number) {
  const { d } = otherPiece;
  const group = pickable(new THREE.Group(), data);
  group.position.set(otherPiece.x, 0, otherPiece.z);
  const cap = makeBlock(otherPiece.w - 0.06, 0.14, d - 0.06, { color, halftone: 0.3 }, 0.05);
  const heights = map(texts, ({ size }) => size * k);
  const sep = texts.length > 1 ? (heights[0] + heights[1]) / 2 + 0.06 : 0;
  const sprites = map(texts, (text, index) => {
    const { ink, size } = text;
    const sprite = label(text.text, { color: ink, size });
    sprite.position.set(0, 0.2, texts.length > 1 ? (index === 0 ? -sep / 2 : sep / 2) / SZ : 0);
    return sprite;
  });
  group.add(cap, ...sprites, hitBox(otherPiece.w, 0.5, d));
  const life = { press: 9, isHot: false };
  return {
    group,
    cap,
    sprites,
    press: () => (life.press = 0),
    setHot: (isOn: boolean) => (life.isHot = isOn),
    setColor: (c: string) => cap.material.color.set(c),
    tick: (deltaSeconds: number) => {
      life.press += deltaSeconds;
      const y = -Math.sin(Math.min(life.press * 12, Math.PI)) * 0.07 + (life.isHot ? 0.04 : 0);
      cap.position.y += (y - cap.position.y) * (1 - Math.exp(-deltaSeconds * 18));
    },
  };
}

export function makePanel(plan: PanelPlan, k: number, palette: GamePalette, words: { readonly cards: RuleWords[]; readonly button: (id: ButtonId) => string; readonly cross: string }) {
  const { inkSoft, soga, gold, paper, nila, clay, sage } = palette;
  const group = new THREE.Group();
  const cards = map(plan.cards, (otherPiece) => {
    const { id } = otherPiece;
    const card = words.cards[id];
    const texts = [{ text: card.sign, size: SIZE.card, ink: palette.ink }, ...(card.sub ? [{ text: card.sub, size: SIZE.sub, ink: inkSoft }] : [])];
    const c = piece(otherPiece, { card: id }, "#efdca8", texts, k);
    const cross = label(words.cross, { color: soga, size: SIZE.card * 2 });
    cross.position.y = 0.3;
    cross.visible = false;
    c.group.add(cross);
    return { ...c, setLook: (look: Look) => {
      cross.visible = look === "crossed";
      c.setColor(match(look)
        .with("on", () => gold)
        .with("crossed", () => "#b9ab90")
        .otherwise(() => "#efdca8"));
    } };
  });
  const keys = map(plan.keys, (otherPiece) => {
    const { id } = otherPiece;
    const isAction = id === "a" || id === "b";
    const color = match(id)
      .when(() => id === "disp", () => paper)
      .when(() => isAction, () => nila)
      .otherwise(() => "#c9a46a");
    const ink = isAction ? paper : palette.ink;
    const c = piece(otherPiece, id === "disp" ? {} : { key: id }, color, [{ text: " ", size: SIZE.key, ink }], k);
    if (id === "disp") c.group.userData.pick = false;
    const shown = { text: "" };
    return { id, ...c, setText: (text: string) => {
      if (text === shown.text) return;
      shown.text = text;
      retext(c.sprites[0], text, { color: ink, size: SIZE.key });
    } };
  });
  const buttons = map(plan.buttons, (otherPiece) => {
    const { id, d } = otherPiece;
    const color = match(id)
      .with("count", () => clay)
      .with("serve", () => sage)
      .otherwise(() => nila);
    const c = piece(otherPiece, { button: id }, color, [{ text: words.button(id), size: SIZE.button, ink: paper }], k);
    const glow = makeMarker(gold, Math.max(otherPiece.w, d) * 0.62);
    glow.visible = false;
    c.group.add(glow);
    return { id, ...c, setGlow: (isOn: boolean) => (glow.visible = isOn) };
  });
  addAll(group, ...map(cards, "group"), ...map(keys, "group"), ...map(buttons, "group"));
  scaleText(group, k);
  const key = (id: KeyId) => keys.find((key) => key.id === id);
  const button = (id: ButtonId) => buttons.find((button) => button.id === id);
  const tick = (deltaSeconds: number) => [...cards, ...keys, ...buttons].forEach(({ tick }) => tick(deltaSeconds));
  return { group, cards, keys, buttons, key, button, tick };
}

export type Panel = ReturnType<typeof makePanel>;
export type { Look as CardLook };
