import { label } from "./sprites";

interface LineStyle {
  color: string;
  size: number;
  background?: string;
  border?: string;
}

/**
 * Iman's firing sheet on the near bank: a board with three lines (who
 * speaks, the set or proposal in large type, the rule or question), Wak
 * Dolah beside it, and wooden planks in front to press: Mulai and the tempo
 * in a volley, the answers in a judgement.
 */
export const WOOD = "#7a4a2a";

export const SHEET = "#2f3a3a";

export const createLine = (style: LineStyle) => label(" ", style);
