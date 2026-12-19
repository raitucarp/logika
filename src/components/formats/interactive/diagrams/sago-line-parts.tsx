import React from "react";
import { map } from "lodash-es";
import { INK, washOf } from "./inks";

export const PITH = washOf(INK.gold, 18);

/** The feast chain: trunks a–d → troughs p, q, r → pots u, v; f = a, b ↦ p, c ↦ q, d ↦ r; g = p ↦ u, q, r ↦ v. */
export const F = [0, 0, 1, 2];

export const G = [0, 1, 1];

export const AY = [16, 32, 48, 64];

export const BY = [24, 40, 56];

export const CY = [32, 48];

const LOG = {
  trunk: { width: 20, height: 8, rx: 2, fill: PITH, stroke: INK.soft, strokeWidth: "1.3" },
  cutEnd: { rx: 2, ry: 4, fill: INK.surface, stroke: INK.soft, strokeWidth: "1" },
} as const;

export function Log({ x, y }: { readonly x: number; readonly y: number }) {
  const trunk = { x: x - 10, y: y - 4 };
  const cutEndCx = x + 10;
  return (
    <g>
      <rect {...trunk} {...LOG.trunk} />
      <ellipse cx={cutEndCx} cy={y} {...LOG.cutEnd} />
    </g>
  );
}

const TROUGH_BOWL = { stroke: INK.secondary, strokeWidth: "1.8" } as const;

export function Trough({ x, y }: { readonly x: number; readonly y: number }) {
  const bowlPath = `M${x - 9} ${y - 3} Q${x} ${y + 6} ${x + 9} ${y - 3}`;
  return <path d={bowlPath} {...TROUGH_BOWL} />;
}

const POT = {
  mouth: { rx: 6, ry: 1.8, fill: INK.surface, stroke: INK.gold, strokeWidth: "1" },
  body: { stroke: INK.soft, strokeWidth: "1.4" },
} as const;

export function Pot({ x, y, isEmpty = false }: { readonly x: number; readonly y: number; readonly isEmpty?: boolean }) {
  const potDash = isEmpty ? "2 2" : undefined;
  const mouthCy = y - 3;
  const potMouth = !isEmpty ? <ellipse cx={x} cy={mouthCy} {...POT.mouth} /> : null;
  const bodyPath = `M${x - 6} ${y - 3} Q${x - 9} ${y + 7} ${x} ${y + 7} Q${x + 9} ${y + 7} ${x + 6} ${y - 3} Z`;
  return (
    <g>
      <path d={bodyPath} {...POT.body} strokeDasharray={potDash} />
      {potMouth}
    </g>
  );
}

const LINK_CURVE = { strokeWidth: "1.3" } as const;

export const link = (x1: number, y1: number, x2: number, y2: number, color: string, key: string, lift = 0) => {
  const curvePath = `M${x1} ${y1} C${x1 + 10} ${y1 - lift} ${x2 - 10} ${y2 - lift} ${x2} ${y2}`;
  return <path key={key} d={curvePath} stroke={color} {...LINK_CURVE} />;
};

const RACK = {
  log: { x: 60 },
  stand: { d: "M40 76 V10 M80 76 V10 M34 76 H86", stroke: INK.soft, strokeWidth: "2" },
} as const;

export function Rack() {
  const logs = map(AY, (y) => <Log key={y} {...RACK.log} y={y} />);
  return (
    <>
      <path {...RACK.stand} />
      {logs}
    </>
  );
}

const TROUGHS = {
  log: { x: 18 },
  trough: { x: 78 },
} as const;

export function Troughs() {
  const logs = map(AY, (y) => <Log key={y} {...TROUGHS.log} y={y} />);
  const troughs = map(BY, (y) => <Trough key={y} {...TROUGHS.trough} y={y} />);
  const forthLinks = map(F, (j, i) => link(30, AY[i], 68, BY[j], INK.secondary, `f${i}`));
  return (
    <>
      {logs}
      {troughs}
      {forthLinks}
    </>
  );
}

const POTS = {
  trough: { x: 30 },
  pot: { x: 90 },
} as const;

export function Pots() {
  const troughs = map(BY, (y) => <Trough key={y} {...POTS.trough} y={y} />);
  const pots = map(CY, (y) => <Pot key={y} {...POTS.pot} y={y} />);
  const potLinks = map(G, (k, j) => link(40, BY[j], 82, CY[k], INK.primary, `g${j}`));
  return (
    <>
      {troughs}
      {pots}
      {potLinks}
    </>
  );
}
