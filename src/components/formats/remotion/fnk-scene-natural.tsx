"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { FnkNatFunctionId } from "@/data/schema/function-kinds-lab";
import { natWindow } from "@/components/formats/labs/fnk-nat-math";
import { TONE_HEX, grow, type SceneTone } from "./prop-scene-kit";
import { Stamp } from "./tre-scene-kit";
import { FNK_VIEW, type FnkSceneProps } from "./fnk-scene-kit";

const N = 6;
const STEP = 56;
const R = 13;

interface StripProps {
  id: FnkNatFunctionId;
  x: number;
  y: number;
  title?: string;
  stamp?: string;
  stampTone: SceneTone;
  frame: number;
  start: number;
}

/** f on the window 0 … 5: arguments on top, values below; nobody-reaches values ringed coral, collisions gold. */
function NatStrip({ id, x, y, title, stamp, stampTone, frame, start }: StripProps) {
  const win = natWindow(id, N);
  const xAt = (n: number) => x + 24 + n * STEP;
  const [top, bottom] = [y + 30, y + 100];
  const ringP = grow(frame, start + 30, start + 40);
  const uid = `fnk-nat-${id}`;
  return (
    <g>
      <defs>
        <marker id={uid} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={TONE_HEX.base} />
        </marker>
      </defs>
      <text x={x} y={y} fill={TONE_HEX.gold} fontSize="17" fontWeight="bold">{title}</text>
      {map(win.arrows, (a, k) => {
        const p = grow(frame, start + 4 + k * 3, start + 14 + k * 3);
        const end = a.inside ? { x: xAt(a.y), y: bottom - R - 4 } : { x: xAt(N - 1) + 46, y: bottom - 24 };
        const sx = xAt(a.x);
        return (
          <path key={a.x} d={`M${sx} ${top + R + 2} L${sx + (end.x - sx) * p} ${top + R + 2 + (end.y - top - R - 2) * p}`} stroke={TONE_HEX.base} strokeWidth="2.4" strokeDasharray={a.inside ? undefined : "5 4"} markerEnd={p > 0.96 ? `url(#${uid})` : undefined} />
        );
      })}
      {map(range(N), (n) => (
        <g key={n}>
          <circle cx={xAt(n)} cy={top} r={R} fill="#13202e" stroke={TONE_HEX.teal} strokeWidth="2.6" />
          <text x={xAt(n)} y={top + 5} textAnchor="middle" fill={TONE_HEX.base} fontSize="15" fontWeight="bold">{n}</text>
        </g>
      ))}
      {map(win.values, (v) => {
        const ring = match(v)
          .with({ status: "miss" }, (): SceneTone => "coral")
          .when((w) => w.inWindow.length > 1, (): SceneTone => "gold")
          .otherwise(() => null);
        return (
          <g key={v.y}>
            {ring && <circle cx={xAt(v.y)} cy={bottom} r={R + 6} fill="none" stroke={TONE_HEX[ring]} strokeWidth="3" strokeDasharray="5 3" opacity={ringP} />}
            <circle cx={xAt(v.y)} cy={bottom} r={R} fill="#13202e" stroke={TONE_HEX.gold} strokeWidth="2.6" />
            <text x={xAt(v.y)} y={bottom + 5} textAnchor="middle" fill={TONE_HEX.base} fontSize="15" fontWeight="bold">{v.y}</text>
          </g>
        );
      })}
      <Stamp x={x + 196} y={y - 6} width={168} text={stamp} tone={stampTone} p={grow(frame, start + 44, start + 54)} />
    </g>
  );
}

/** Babak 2: the four examples on ℕ: constant, identity, successor, and x/2 or (x + 1)/2. */
export function NaturalScene({ frame, t }: FnkSceneProps) {
  const strips: Omit<StripProps, "frame">[] = [
    { id: "constant", x: 20, y: 30, title: t.constTitle, stamp: t.constStamp, stampTone: "coral", start: 0 },
    { id: "identity", x: 462, y: 30, title: t.idTitle, stamp: t.idStamp, stampTone: "gold", start: 12 },
    { id: "successor", x: 20, y: 184, title: t.succTitle, stamp: t.succStamp, stampTone: "teal", start: 24 },
    { id: "halfUp", x: 462, y: 184, title: t.halfTitle, stamp: t.halfStamp, stampTone: "teal", start: 36 },
  ];
  return (
    <svg viewBox={FNK_VIEW} style={{ width: "100%", height: "100%" }}>
      {map(strips, (s) => <NatStrip key={s.id} {...s} frame={frame} />)}
    </svg>
  );
}
