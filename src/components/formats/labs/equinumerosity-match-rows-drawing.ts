import type { EquinumerosityLink } from "@/data/schema/equinumerosity-lab";
import type { MatchReport } from "./equinumerosity-links";
import { equinumerosity } from "./EquinumerosityLabs.styles";

export interface RowMember {
  readonly id: string;
  readonly text: string;
}

export interface EquinumerosityMatchRowsProps {
  readonly left: RowMember[];
  readonly right: RowMember[];
  readonly links: EquinumerosityLink[];
  readonly report: Pick<MatchReport, "missing" | "doubled" | "shared" | "idle">;
  readonly leftCaption: string;
  readonly rightCaption: string;
  readonly chosen?: string | null;
  /** Links whose plate lies off the drawn row: the plate's text, and whether it lies to the left. */
  readonly stubs?: { from: string; text: string; isLeftward: boolean }[];
  /** Endless rows: "…" after the left row, after the right row, and before it too (ℤ). */
  readonly endless?: { isLeft: boolean; isRight: boolean; isRightBefore: boolean };
  readonly moreMark?: string;
  readonly onLeft?: (id: string) => void;
  readonly onRight?: (id: string) => void;
}

const TOP = 62;

const BOTTOM = 180;

export const DRAWING_HEIGHT = 240;

export const TEAL = "var(--accent-secondary)";

export const CORAL = "var(--accent-primary)";

export const INK = "var(--ink-primary)";

const MUTED = "var(--ink-muted)";

export const EQUINUMEROSITY_MATCH_ROWS = {
  link: { y1: TOP + 22, y2: BOTTOM - 14, strokeWidth: "3", strokeLinecap: "round" },
  stubLine: {
    y1: TOP + 22,
    y2: BOTTOM - 52,
    stroke: TEAL,
    strokeWidth: "3",
    strokeDasharray: "5 4",
    strokeLinecap: "round",
  },
  stubLabel: { y: BOTTOM - 36, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: TEAL },
  dinerRing: { className: "equ-ring", cy: TOP, r: 23, fill: "none", stroke: "var(--accent-gold)", strokeWidth: "3" },
  diner: { cy: TOP, r: 17, fill: "#b5553a" },
  dinerHead: { cy: TOP - 6, r: 6, fill: "#f3d9b5" },
  guestLabel: { y: TOP - 26, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: INK },
  plateRing: {
    className: "equ-ring",
    cy: BOTTOM,
    rx: 27,
    ry: 15,
    fill: "none",
    stroke: "var(--accent-gold)",
    strokeWidth: "3",
    opacity: 0,
  },
  plate: { cy: BOTTOM, rx: 21, ry: 10, fill: "#fbf6ec" },
  plateRim: { cy: BOTTOM, rx: 12, ry: 5, fill: "none", stroke: "#c9a46a", strokeWidth: "1.5" },
  plateLabel: { y: BOTTOM + 30, textAnchor: "middle", fontSize: "15", fontWeight: "bold", fill: INK },
  moreGuests: { y: TOP + 6, textAnchor: "middle", fontSize: "20", fontWeight: "bold", fill: MUTED },
  morePlates: { y: BOTTOM + 6, textAnchor: "middle", fontSize: "20", fontWeight: "bold", fill: MUTED },
  earlierPlates: { x: 14, y: BOTTOM + 6, textAnchor: "middle", fontSize: "20", fontWeight: "bold", fill: MUTED },
  drawing: { className: equinumerosity.svg(), role: "group" },
  guestCaption: { x: 8, y: 16, fontSize: "13", fontWeight: "bold", fill: MUTED },
  plateCaption: { x: 8, y: DRAWING_HEIGHT - 6, fontSize: "13", fontWeight: "bold", fill: MUTED },
} as const;
