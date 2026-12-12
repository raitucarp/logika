"use client";

import React from "react";
import { includes, map, range } from "lodash-es";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit";
import { OPS_VIEW, type OpsSceneProps } from "./ops-scene-unary";

const NUMBERS = range(0, 7);
const LINE_Y = 178;
const xOf = (n: number) => 150 + n * 108;

/** An arc above (or below) the number line from m to n, drawn up to progress p. */
function Hop({ from, to, lift, tone, p, uid }: { from: number; to: number; lift: number; tone: SceneTone; p: number; uid: string }) {
  const x1 = xOf(from);
  const x2 = xOf(to);
  const y = lift > 0 ? LINE_Y - 16 : LINE_Y + 16;
  return (
    <path
      d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y - lift} ${x2 + (x2 > x1 ? -6 : 6)} ${y}`}
      pathLength={1}
      fill="none"
      stroke={TONE_HEX[tone]}
      strokeWidth={tone === "gold" ? 4 : 3}
      strokeDasharray="1"
      strokeDashoffset={1 - p}
      markerEnd={p > 0.96 ? `url(#${uid}-${tone})` : undefined}
    />
  );
}

/** Babak 2: the successor relation on the integers: S, its converse S⁻¹, S | S (two hops), and S[{1, 2, 3}]. */
export function SuccessorScene({ frame, t }: OpsSceneProps) {
  const uid = "ops-succ";
  const startSet = [1, 2, 3];
  const imageSet = [2, 3, 4];
  const startP = grow(frame, 78, 88);
  const imageP = grow(frame, 88, 98);
  const legend: { text?: string; tone: SceneTone; p: number; y: number }[] = [
    { text: t.succTitle, tone: "teal", p: grow(frame, 2, 12), y: 96 },
    { text: t.predTitle, tone: "coral", p: grow(frame, 24, 34), y: 262 },
    { text: t.twoStepTitle, tone: "gold", p: grow(frame, 46, 56), y: 48 },
    { text: t.succImage, tone: "base", p: imageP, y: 304 },
  ];
  return (
    <svg viewBox={OPS_VIEW} style={{ width: "100%", height: "100%" }}>
      <defs>
        {map(["teal", "coral", "gold"] as SceneTone[], (tone) => (
          <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX[tone]} />
          </marker>
        ))}
      </defs>
      <path d={`M${xOf(-0.8)} ${LINE_Y} H${xOf(6.8)}`} stroke="rgba(246,240,228,0.5)" strokeWidth="2" />
      {map(range(0, 6), (n) => (
        <Hop key={`s${n}`} uid={uid} from={n} to={n + 1} lift={44} tone="teal" p={grow(frame, 4 + n * 3, 14 + n * 3)} />
      ))}
      {map(range(0, 6), (n) => (
        <Hop key={`p${n}`} uid={uid} from={n + 1} to={n} lift={-44} tone="coral" p={grow(frame, 26 + n * 3, 36 + n * 3)} />
      ))}
      {map(range(0, 5), (n) => (
        <Hop key={`ss${n}`} uid={uid} from={n} to={n + 2} lift={104} tone="gold" p={grow(frame, 48 + n * 4, 60 + n * 4)} />
      ))}
      {map(NUMBERS, (n) => {
        const ring = includes(imageSet, n) ? imageP : includes(startSet, n) ? startP * (1 - imageP) : 0;
        return (
          <g key={n}>
            <circle cx={xOf(n)} cy={LINE_Y} r={22} fill="#13202e" stroke={includes(imageSet, n) && imageP > 0.5 ? TONE_HEX.gold : TONE_HEX.teal} strokeWidth="3" />
            <circle cx={xOf(n)} cy={LINE_Y} r={30} fill="none" stroke={TONE_HEX.gold} strokeWidth="2.5" strokeDasharray="5 4" opacity={ring} />
            <text x={xOf(n)} y={LINE_Y + 7} textAnchor="middle" fill="#F6F0E4" fontSize="20" fontWeight="bold">{n}</text>
          </g>
        );
      })}
      {map(legend, (l) => (
        <text key={l.y} x={34} y={l.y} fill={TONE_HEX[l.tone]} fontSize="17" fontWeight="bold" opacity={l.p}>{l.text}</text>
      ))}
    </svg>
  );
}
