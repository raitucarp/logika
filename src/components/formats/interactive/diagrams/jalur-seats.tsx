import React from "react";
import { filter, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { clanHue, clanShape, markPath } from "@/components/formats/labs/pal-clans";
import { jInverse, rowerAt } from "@/components/formats/labs/pal-math";
import type { DiagramStepProps } from "./diagram-step";

const INK = "var(--ink-secondary)";
const GOLD = "var(--accent-gold)";
const RED = "var(--accent-primary)";
const WOOD = "color-mix(in srgb, var(--accent-gold) 16%, transparent)";
const WATER = "color-mix(in srgb, var(--accent-secondary) 14%, transparent)";
const SEATS = 16;
const X0 = 16;
const PITCH = 5.6;
const HULL_Y = 30;
const POSTS = 18;
const POST_X0 = 9;
const POST_PITCH = 6;

const sx = (s: number) => round(X0 + (s - 1) * PITCH + PITCH / 2, 2);
const px = (k: number) => round(POST_X0 + (k - 1) * POST_PITCH, 2);

function Num({ x, y, v, color = INK, size = 3.4 }: { readonly x: number; readonly y: number; readonly v: number | string; readonly color?: string; readonly size?: number }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color} stroke="none">{v}</text>;
}

function Mark({ x, y, n, r = 2.2 }: { readonly x: number; readonly y: number; readonly n: number; readonly r?: number }) {
  return <path d={markPath(clanShape(n), r)} transform={`translate(${x} ${y})`} fill={clanHue(n)} fillRule="evenodd" stroke={INK} strokeWidth="0.4" />;
}

/** The river and the long hull with its prow, Ujang at the bow and Sari's drum at the stern. */
function Hull() {
  const right = X0 + SEATS * PITCH;
  return (
    <>
      <rect x={2} y={18} width={116} height={30} rx={3} fill={WATER} stroke="none" />
      <path d={`M${X0 - 9} ${HULL_Y} Q${X0} ${HULL_Y - 7} ${X0 + 4} ${HULL_Y - 6} H${right - 4} Q${right} ${HULL_Y - 7} ${right + 7} ${HULL_Y} Q${right} ${HULL_Y + 7} ${right - 4} ${HULL_Y + 6} H${X0 + 4} Q${X0} ${HULL_Y + 7} ${X0 - 9} ${HULL_Y} Z`} fill={WOOD} stroke={INK} strokeWidth="1.3" />
      <path d={`M${X0 - 9} ${HULL_Y} L${X0 - 13} ${HULL_Y - 8}`} stroke={GOLD} strokeWidth="1.4" />
      <circle cx={X0 - 5} cy={HULL_Y - 11} r={1.6} stroke={INK} strokeWidth="0.8" />
      <path d={`M${X0 - 5} ${HULL_Y - 9.4} V${HULL_Y - 3} M${X0 - 8} ${HULL_Y - 9} L${X0 - 5} ${HULL_Y - 7} L${X0 - 2} ${HULL_Y - 10}`} stroke={INK} strokeWidth="0.8" />
      <ellipse cx={right + 1} cy={HULL_Y} rx={2.2} ry={2.8} fill={RED} fillOpacity={0.5} stroke={INK} strokeWidth="0.8" />
    </>
  );
}

/** Sixteen thwarts across the hull, numbered from the bow. */
function Thwarts() {
  const thwarts = map(range(1, SEATS + 1), (s) => (
    <g key={s}>
      <path d={`M${sx(s)} ${HULL_Y - 4.5} V${HULL_Y + 4.5}`} stroke={INK} strokeWidth="0.7" />
      <Num x={sx(s)} y={HULL_Y + 11} v={s} />
    </g>
  ));
  return <>{thwarts}</>;
}

/** The rowers of every seat whose clan is listed, each drawn as its clan's mark. */
function Rowers({ clans }: { readonly clans: number[] }) {
  const seats = filter(range(1, SEATS + 1), (s) => clans.includes(rowerAt(s).n));
  const rowers = map(seats, (s) => <Mark key={s} x={sx(s)} y={HULL_Y} n={rowerAt(s).n} />);
  return <>{rowers}</>;
}

/** Ujang's test posts for j, one per seat: a mark where some 2ⁿ3ᵐ lands, a coral cross where none does. */
function Posts() {
  const posts = map(range(1, POSTS + 1), (k) => {
    const p = jInverse(k);
    const postMark = p ? <Mark x={px(k)} y={59} n={p.n} r={2} /> : <path d={`M${px(k) - 1.6} 57.4 l3.2 3.2 m0 -3.2 l-3.2 3.2`} stroke={RED} strokeWidth="0.9" />;
    return (
      <g key={k}>
        <path d={`M${px(k)} 72 V62`} stroke={INK} strokeWidth="1" />
        <Num x={px(k)} y={78} v={k} size={3} />
        {postMark}
      </g>
    );
  });
  return (
    <>
      <path d={`M4 72 H116`} stroke={INK} strokeWidth="0.8" />
      {posts}
    </>
  );
}

export function JalurSeatsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Hull />)
    .with(2, () => <><Hull /><Thwarts /></>)
    .with(3, () => <><Hull /><Thwarts /><Rowers clans={[0]} /></>)
    .with(4, () => <><Hull /><Thwarts /><Rowers clans={[0, 1]} /></>)
    .with(5, () => <><Hull /><Thwarts /><Rowers clans={[0, 1, 2, 3, 4]} /></>)
    .otherwise(() => <><Hull /><Thwarts /><Rowers clans={[0, 1, 2, 3, 4]} /><Posts /></>);
}
