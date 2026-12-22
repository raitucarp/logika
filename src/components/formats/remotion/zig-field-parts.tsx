import { HUE } from "./zig-scene-kit";
import * as Drawing from "@/components/ui/Drawing";

const TITLE_LOOK = { textAnchor: "middle", fill: HUE.gold, fontSize: "17", fontWeight: "bold" } as const;

export const COLUMN_HEAD_LOOK = { textAnchor: "middle", fill: HUE.muted, fontSize: "13", fontWeight: "bold" } as const;

export const ROW_HEAD_LOOK = { ...COLUMN_HEAD_LOOK, textAnchor: "end" } as const;

export const PAN_TEXT_LOOK = { textAnchor: "middle", fill: HUE.dark, fontWeight: "bold" } as const;

export const BRINE_LOOK = { rx: "4", fill: HUE.brine } as const;

export const SALT_LOOK = { rx: "4", fill: HUE.salt } as const;

export const DIKE_LOOK = { rx: "7", fill: HUE.dike } as const;

export const NO_RING = "none";

export const RING_WIDTH = 3;

/** The dike shows this much between pans, and this much around the field. */
export const PAN_MARGIN = 2;

export const DIKE_MARGIN = 5;

interface FieldTitleProps {
  readonly x: number;
  readonly y: number;
  readonly title?: string;
}

/** The field's name above it, when it has one. */
export function FieldTitle({ x, y, title }: FieldTitleProps) {
  if (!title) return null;
  return (
    <Drawing.Text x={x} y={y} {...TITLE_LOOK}>
      {title}
    </Drawing.Text>
  );
}
