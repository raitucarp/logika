import { map, max } from "lodash-es";
import { widestPanel, type PanelContent } from "./content";
import { DEPTH, UP, textWidth, type ScreenBox, type TextSizes } from "./look";
import type { SessionState } from "./state";
import type { Labels, Spec } from "./types";

/** The papan's measures for a step: lines broken to fit, board width and height (scaled with the text). */

export interface PanelLook {
  readonly content: PanelContent;
  readonly chars: number;
  readonly isCompact: boolean;
  readonly at: { readonly x: number; readonly y: number; readonly z: number };
  readonly w: number;
  readonly h: number;
  readonly pad: number;
  readonly size: { readonly title: number; readonly line: number; readonly button: number };
  readonly row: number;
  readonly btnStep: number;
}

/** `chars` per line (wide canvases), or a board `width` the lines are broken to fit (tall canvases). */
export function panelLook(spec: Spec, labels: Labels, state: SessionState, text: TextSizes, u: number, fit: { readonly chars?: number; readonly width?: number; readonly isCompact: boolean }): Omit<PanelLook, "at"> {
  const { isCompact } = fit;
  const { title, line, button } = text;
  const size = { title: title * u, line: line * u, button: button * u };
  const pad = 0.26 * u;
  const perChar = textWidth("abcdefghijklmnopqrst", size.line) / 20;
  const chars = fit.chars ?? Math.max(18, Math.floor(((fit.width ?? 0) - 2 * pad) / perChar) - 1);
  const content = widestPanel(spec, labels, state, chars, isCompact);
  const widths = [textWidth(content.title, size.title), ...map(content.lines, ({ text }) => textWidth(text, size.line)), ...map(content.buttons, ({ text }) => textWidth(text, size.button))];
  const width = Math.max((max(widths) ?? 2) + 2 * pad, fit.width ?? 0);
  const row = size.line * 1.1;
  const btnStep = size.button * 1.3;
  const height = pad + size.title + 0.14 * u + content.lines.length * row + (content.buttons.length ? 0.16 * u + content.buttons.length * btnStep : 0) + pad;
  return { content, chars, isCompact, w: width, h: height, pad, size, row, btnStep };
}

export const panelBox = ({ at, w, h }: PanelLook): ScreenBox => ({
  sx0: at.x - w / 2,
  sx1: at.x + w / 2,
  sy0: UP * at.y - DEPTH * at.z,
  sy1: UP * (at.y + h) - DEPTH * at.z,
});
