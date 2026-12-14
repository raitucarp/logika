import { map, max } from "lodash-es";
import { widestPanel, type PanelContent } from "./content";
import { DEPTH, UP, textWidth, type ScreenBox, type TextSizes } from "./look";
import type { SessionState } from "./state";
import type { Labels, Spec } from "./types";

/** The papan's measures for a step: lines broken to fit, board width and height (scaled with the text). */

export interface PanelLook {
  content: PanelContent;
  chars: number;
  compact: boolean;
  at: { x: number; y: number; z: number };
  w: number;
  h: number;
  pad: number;
  size: { title: number; line: number; button: number };
  row: number;
  btnStep: number;
}

/** `chars` per line (wide canvases), or a board `width` the lines are broken to fit (tall canvases). */
export function panelLook(spec: Spec, labels: Labels, state: SessionState, text: TextSizes, u: number, fit: { chars?: number; width?: number; compact: boolean }): Omit<PanelLook, "at"> {
  const size = { title: text.title * u, line: text.line * u, button: text.button * u };
  const pad = 0.26 * u;
  const perChar = textWidth("abcdefghijklmnopqrst", size.line) / 20;
  const chars = fit.chars ?? Math.max(18, Math.floor(((fit.width ?? 0) - 2 * pad) / perChar) - 1);
  const content = widestPanel(spec, labels, state, chars, fit.compact);
  const widths = [textWidth(content.title, size.title), ...map(content.lines, (l) => textWidth(l.text, size.line)), ...map(content.buttons, (b) => textWidth(b.text, size.button))];
  const w = Math.max((max(widths) ?? 2) + 2 * pad, fit.width ?? 0);
  const row = size.line * 1.1;
  const btnStep = size.button * 1.3;
  const h = pad + size.title + 0.14 * u + content.lines.length * row + (content.buttons.length ? 0.16 * u + content.buttons.length * btnStep : 0) + pad;
  return { content, chars, compact: fit.compact, w, h, pad, size, row, btnStep };
}

export const panelBox = (p: PanelLook): ScreenBox => ({
  sx0: p.at.x - p.w / 2,
  sx1: p.at.x + p.w / 2,
  sy0: UP * p.at.y - DEPTH * p.at.z,
  sy1: UP * (p.at.y + p.h) - DEPTH * p.at.z,
});
