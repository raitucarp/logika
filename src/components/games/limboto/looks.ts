import type { GamePalette } from "../engine";
import type { TextSpriteOptions } from "../engine/text-sprite";

/** How a mark label looks: dry, wet (with a wave), asked by Om Ilyas, lit right or wrong, under the pointer. */
export type MarkLook = "dry" | "wet" | "ask" | "good" | "bad" | "hot";

export const looks = (p: GamePalette): Record<MarkLook, TextSpriteOptions> => ({
  dry: { color: p.ink, background: p.paper, border: p.inkSoft },
  wet: { color: p.paper, background: p.nila, border: p.nila },
  ask: { color: p.ink, background: p.gold, border: p.ink },
  good: { color: p.ink, background: p.sage, border: p.ink },
  bad: { color: p.paper, background: p.soga, border: p.ink },
  hot: { color: p.ink, background: p.paperDeep, border: p.ink },
});
