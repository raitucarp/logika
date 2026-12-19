import type * as THREE from "three";
import { compact, forEach, map, max } from "lodash-es";
import { makeTextSprite, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";
import { fill } from "./notation";
import { dropSprite, retext, textSprite } from "./sprites";
import type { Labels, Spec } from "./types";

/**
 * Shore tools under the board: the sweep-net sign (toggles the tool) and the
 * hold: a "−  Palka: n peti  +" row.
 */

export function buildDock(spec: Spec, labels: Labels, palette: GamePalette) {
  const { ink, paper, gold, clay } = palette;
  const { sweepSign, holdMinus, holdPlus, sweepSignOn } = labels;
  const style = {
    tool: { color: ink, background: paper, border: gold, size: 0.3 },
    toolOn: { color: paper, background: gold, border: ink, size: 0.3 },
    hold: { color: ink, background: paper, border: clay, size: 0.3 },
    button: { color: paper, background: clay, border: ink, size: 0.36 },
  } satisfies Record<string, TextSpriteOptions>;

  const toolSign = spec.sweeps ? pickable(textSprite(fill(sweepSign, { n: spec.sweeps }), style.tool), { ui: "tool" }) : null;
  const holdSign = spec.hold ? textSprite(fill(labels.holdSign, { n: spec.hold.start }), style.hold) : null;
  const minus = spec.hold ? pickable(textSprite(holdMinus, style.button), { ui: "holdMinus" }) : null;
  const plus = spec.hold ? pickable(textSprite(holdPlus, style.button), { ui: "holdPlus" }) : null;

  /** Room a re-worded sign needs: the base width of its widest wording (read by `plan.ts`). */
  const roomFor = (sign: THREE.Sprite | null, texts: string[], look: TextSpriteOptions) => {
    if (!sign) return;
    const probes = map(texts, (text) => makeTextSprite(text, look));
    sign.userData.room = max(map(probes, ({ scale }) => scale.x));
    forEach(probes, dropSprite);
  };
  roomFor(toolSign, [fill(sweepSign, { n: spec.sweeps ?? 0 }), fill(sweepSignOn, { n: spec.sweeps ?? 0 })], style.tool);
  roomFor(holdSign, [fill(labels.holdSign, { n: spec.hold?.max ?? 0 })], style.hold);

  /** Sign rows under the board: the sweep sign alone, then "−  Palka  +". */
  const rows = compact([toolSign ? [toolSign] : null, holdSign && minus && plus ? [minus, holdSign, plus] : null]);

  const shown = { tool: `false:${spec.sweeps ?? 0}` };
  /** Re-word the sweep sign only when its state really changed (it is called on every refresh). */
  const setTool = (isOn: boolean, n: number) => {
    const key = `${isOn}:${n}`;
    if (!toolSign || key === shown.tool) return;
    shown.tool = key;
    retext(toolSign, fill(isOn ? sweepSignOn : sweepSign, { n }), isOn ? style.toolOn : style.tool);
  };
  const setHold = (n: number, isLocked: boolean) => {
    if (holdSign) retext(holdSign, fill(labels.holdSign, { n }), style.hold);
    forEach(compact([minus, plus]), (sprite) => (sprite.visible = !isLocked));
  };

  return { rows, setTool, setHold, sprites: compact([toolSign, minus, holdSign, plus]) };
}

