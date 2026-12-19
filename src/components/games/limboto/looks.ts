import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** How a mark label looks: dry, wet (with a wave), asked by Om Ilyas, lit right or wrong, under the pointer. */
export type MarkLook = "dry" | "wet" | "ask" | "good" | "bad" | "hot";

export const looks = (palette: GamePalette): Record<MarkLook, TextSpriteOptions> => ({
  dry: { color: palette.ink, background: palette.paper, border: palette.inkSoft },
  wet: { color: palette.paper, background: palette.nila, border: palette.nila },
  ask: { color: palette.ink, background: palette.gold, border: palette.ink },
  good: { color: palette.ink, background: palette.sage, border: palette.ink },
  bad: { color: palette.paper, background: palette.soga, border: palette.ink },
  hot: { color: palette.ink, background: palette.paperDeep, border: palette.ink },
});
