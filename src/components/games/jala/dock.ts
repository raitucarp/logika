import type * as THREE from "three";
import { compact, forEach, map, max } from "lodash-es";
import { makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import { fill } from "./notation";
import { dropSprite, retext, textSprite } from "./sprites";
import type { Labels, Specification } from "./types";

const readProbeX = ({ scale }: THREE.Sprite) => scale.x;

/**
 * Shore tools under the board: the sweep-net sign (toggles the tool) and the
 * hold: a "−  Palka: n peti  +" row.
 */

export function buildDock(specification: Specification, labels: Labels, palette: GamePalette) {
  const { ink, paper, gold, clay } = palette;
  const { sweepSign, holdMinus, holdPlus, sweepSignOn } = labels;
  const style = {
    tool: { color: ink, background: paper, border: gold, size: 0.3 },
    toolOn: { color: paper, background: gold, border: ink, size: 0.3 },
    hold: { color: ink, background: paper, border: clay, size: 0.3 },
    button: { color: paper, background: clay, border: ink, size: 0.36 },
  } satisfies Record<string, TextSpriteOptions>;

  const toolSign = specification.sweeps
    ? pickable(textSprite(fill(sweepSign, { n: specification.sweeps }), style.tool), { ui: "tool" })
    : null;
  const holdSign = specification.hold
    ? textSprite(fill(labels.holdSign, { n: specification.hold.start }), style.hold)
    : null;
  const minus = specification.hold ? pickable(textSprite(holdMinus, style.button), { ui: "holdMinus" }) : null;
  const plus = specification.hold ? pickable(textSprite(holdPlus, style.button), { ui: "holdPlus" }) : null;

  /** Room a re-worded sign needs: the base width of its widest wording (read by `plan.ts`). */
  const roomFor = (sign: THREE.Sprite | null, texts: string[], look: TextSpriteOptions) => {
    if (!sign) return;
    const createProbe = (text: string) => makeTextSprite(text, look);
    const probes = map(texts, createProbe);
    sign.userData.room = max(map(probes, readProbeX));
    forEach(probes, dropSprite);
  };
  roomFor(
    toolSign,
    [fill(sweepSign, { n: specification.sweeps ?? 0 }), fill(sweepSignOn, { n: specification.sweeps ?? 0 })],
    style.tool
  );
  roomFor(holdSign, [fill(labels.holdSign, { n: specification.hold?.max ?? 0 })], style.hold);

  /** Sign rows under the board: the sweep sign alone, then "−  Palka  +". */
  const rows = compact([toolSign ? [toolSign] : null, holdSign && minus && plus ? [minus, holdSign, plus] : null]);

  const shown = { tool: `false:${specification.sweeps ?? 0}` };
  /** Re-word the sweep sign only when its state really changed (it is called on every refresh). */
  const setTool = (isOn: boolean, sweepsLeft: number) => {
    const key = `${isOn}:${sweepsLeft}`;
    if (!toolSign || key === shown.tool) return;
    shown.tool = key;
    retext(toolSign, fill(isOn ? sweepSignOn : sweepSign, { n: sweepsLeft }), isOn ? style.toolOn : style.tool);
  };
  const setHold = (holdSize: number, isLocked: boolean) => {
    if (holdSign) retext(holdSign, fill(labels.holdSign, { n: holdSize }), style.hold);
    const setSpriteVisible = (sprite: THREE.Sprite) => (sprite.visible = !isLocked);
    forEach(compact([minus, plus]), setSpriteVisible);
  };

  return { rows, setTool, setHold, sprites: compact([toolSign, minus, holdSign, plus]) };
}

