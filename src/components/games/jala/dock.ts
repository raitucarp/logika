import * as THREE from "three";
import { compact, forEach, map, min, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/meshes";
import { fill } from "./notation";
import { retext, textSprite, dropObject } from "./sprites";
import type { Labels, Spec } from "./types";

/**
 * Shore tools under the board: the sweep-net sign (toggles the tool) and the
 * hold: a "−  Palka: n peti  +" row with a pile of crates that grows with n.
 */

export interface DockRow {
  sprites: THREE.Sprite[];
  /** Horizontal screen offsets of the sprites inside the row. */
  offsets: number[];
  width: number;
}

const GAP = 0.12;

export function buildDock(spec: Spec, labels: Labels, palette: GamePalette) {
  const style = {
    tool: { color: palette.ink, background: palette.paper, border: palette.gold, size: 0.3 },
    toolOn: { color: palette.paper, background: palette.gold, border: palette.ink, size: 0.3 },
    hold: { color: palette.ink, background: palette.paper, border: palette.clay, size: 0.3 },
    button: { color: palette.paper, background: palette.clay, border: palette.ink, size: 0.36 },
  } satisfies Record<string, TextSpriteOptions>;

  const toolSign = spec.sweeps ? pickable(textSprite(fill(labels.sweepSign, { n: spec.sweeps }), style.tool), { ui: "tool" }) : null;
  const holdSign = spec.hold ? textSprite(fill(labels.holdSign, { n: spec.hold.start }), style.hold) : null;
  const minus = spec.hold ? pickable(textSprite(labels.holdMinus, style.button), { ui: "holdMinus" }) : null;
  const plus = spec.hold ? pickable(textSprite(labels.holdPlus, style.button), { ui: "holdPlus" }) : null;

  const toolRow: DockRow | null = toolSign ? { sprites: [toolSign], offsets: [0], width: toolSign.scale.x } : null;
  const holdRow: DockRow | null =
    holdSign && minus && plus
      ? (() => {
          const reach = holdSign.scale.x / 2 + GAP + minus.scale.x / 2;
          return { sprites: [minus, holdSign, plus], offsets: [-reach, 0, reach], width: holdSign.scale.x + 2 * (minus.scale.x + GAP) };
        })()
      : null;

  const crates = new THREE.Group();
  const pile = (n: number) => {
    [...crates.children].forEach(dropObject);
    forEach(range(min([n, 12]) ?? 0), (i) => {
      const crate = makeBlock(0.26, 0.2, 0.26, { color: i % 2 ? palette.clay : "#d39a5e", halftone: 0.35 }, 0.03);
      crate.position.set((i % 3) * 0.3 - 0.3, 0.12 + Math.floor(i / 6) * 0.21, (Math.floor(i / 3) % 2) * 0.3);
      crates.add(crate);
    });
  };
  pile(spec.hold?.start ?? 0);

  const shown = { tool: `false:${spec.sweeps ?? 0}` };
  /** Re-word the sweep sign only when its state really changed (it is called on every refresh). */
  const setTool = (on: boolean, n: number) => {
    const key = `${on}:${n}`;
    if (!toolSign || key === shown.tool) return;
    shown.tool = key;
    retext(toolSign, fill(on ? labels.sweepSignOn : labels.sweepSign, { n }), on ? style.toolOn : style.tool);
  };
  const setHold = (n: number, locked: boolean) => {
    if (holdSign) retext(holdSign, fill(labels.holdSign, { n }), style.hold);
    forEach(compact([minus, plus]), (b) => (b.visible = !locked));
    pile(n);
  };

  return { rows: compact([toolRow, holdRow]), crates, setTool, setHold, sprites: compact([toolSign, minus, holdSign, plus]) };
}

export const rowWidths = (rows: DockRow[]) => map(rows, "width");
