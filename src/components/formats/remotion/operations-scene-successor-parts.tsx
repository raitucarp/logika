import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

export const LINE_Y = 178;

export const xOf = (number: number) => 150 + number * 108;

const HOP_HOP_LINE = { pathLength: 1, fill: "none", strokeDasharray: "1" } as const;

interface HopProps {
  readonly from: number;
  readonly to: number;
  readonly lift: number;
  readonly tone: SceneTone;
  readonly progress: number;
  readonly uniqueIdentifier: string;
}

/** An arc above (or below) the number line from m to n, drawn up to progress p. */
export function Hop({ from, to, lift, tone, progress, uniqueIdentifier }: HopProps) {
  const x1 = xOf(from);
  const x2 = xOf(to);
  const y = lift > 0 ? LINE_Y - 16 : LINE_Y + 16;
  const hopPath = `M${x1} ${y} Q${(x1 + x2) / 2} ${y - lift} ${x2 + (x2 > x1 ? -6 : 6)} ${y}`;
  const hopWidth = tone === "gold" ? 4 : 3;
  const hopHead = progress > 0.96 ? `url(#${uniqueIdentifier}-${tone})` : undefined;
  const hopLineStrokeDashoffset = 1 - progress;
  return (
    <Drawing.Path
      d={hopPath}
      {...HOP_HOP_LINE}
      stroke={TONE_HEX[tone]}
      strokeWidth={hopWidth}
      strokeDashoffset={hopLineStrokeDashoffset}
      markerEnd={hopHead}
    />
  );
}
