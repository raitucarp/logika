import { round } from "lodash-es";
import { type KerinciPair } from "@/components/assembly3d/sculpt-kerinci-example";
import * as Drawing from "@/components/ui/Drawing";

export const FIRST_LIMIT = 6;

export const SECOND_LIMIT = 4;

export const centerX = 440;

export const centerY = 168;

export const screenX = 36;

export const screenY = 34;

export const at = ({ numerator, denominator }: KerinciPair) => ({
  x: centerX + numerator * screenX,
  y: centerY - denominator * screenY,
});

const CLASS_LINE_CLASS_STROKE = { strokeWidth: "3", opacity: "0.6", strokeLinecap: "round" } as const;

interface ClassLineProps {
  readonly pair: KerinciPair;
  readonly color: string;
  readonly progress: number;
}

/** The class as the line through the origin, both ways across the window, drawn in by `s`. */
export function ClassLine({ pair, color, progress }: ClassLineProps) {
  if (progress <= 0) return null;
  const stretch = Math.min(
    (FIRST_LIMIT + 0.5) / Math.max(1, Math.abs(pair.numerator)),
    (SECOND_LIMIT + 0.5) / Math.max(1, Math.abs(pair.denominator))
  );
  const end = at({
    numerator: pair.numerator * stretch * progress,
    denominator: pair.denominator * stretch * progress,
  });
  const start = at({
    numerator: -pair.numerator * stretch * progress,
    denominator: -pair.denominator * stretch * progress,
  });
  const classStroke = { x1: round(start.x, 2), y1: round(start.y, 2), x2: round(end.x, 2), y2: round(end.y, 2) };
  return <Drawing.Line {...classStroke} stroke={color} {...CLASS_LINE_CLASS_STROKE} />;
}
