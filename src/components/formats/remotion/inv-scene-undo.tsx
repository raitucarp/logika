"use client";

import React from "react";
import { map, range } from "lodash-es";
import { Cross, TONE_HEX, grow } from "./prop-scene-kit";
import { Stamp } from "./tre-scene-kit";
import { INV_VIEW, type InvSceneProps } from "./inv-scene-kit";

const STEP = 70;
const ZERO_X = 300;
const LABEL_X = 52;
const SIDE_X = 612;
const xOf = (n: number) => ZERO_X + n * STEP;

/** One hop over (f, +1) or under (g, −1) between two numbers of a strip, drawn as it grows. */
function Hop({ a, b, y, p, under }: { a: number; b: number; y: number; p: number; under: boolean }) {
  const s = under ? 1 : -1;
  const [x1, x2] = [xOf(a), xOf(b)];
  return (
    <path
      d={`M${x1} ${y + s * 18} Q${(x1 + x2) / 2} ${y + s * 58} ${x2} ${y + s * 20}`}
      pathLength={1}
      fill="none"
      stroke={under ? TONE_HEX.gold : TONE_HEX.teal}
      strokeWidth="3"
      strokeDasharray="1"
      strokeDashoffset={1 - p}
    />
  );
}

/** A strip of numbers with its name, every number a dark disc. */
function Strip({ from, to, y, label }: { from: number; to: number; y: number; label?: string }) {
  return (
    <g>
      <text x={LABEL_X} y={y + 8} textAnchor="middle" fill={TONE_HEX.gold} fontSize="24" fontWeight="bold">{label}</text>
      {map(range(from, to + 1), (n) => (
        <g key={n}>
          <circle cx={xOf(n)} cy={y} r={18} fill="#13202e" stroke={TONE_HEX.teal} strokeWidth="2.5" />
          <text x={xOf(n)} y={y + 6} textAnchor="middle" fill={TONE_HEX.base} fontSize="17" fontWeight="bold">{n}</text>
        </g>
      ))}
    </g>
  );
}

/**
 * Babak 1: the successor f(x) = x + 1 hops forward, g(y) = y − 1 hops back. On ℤ every hop back lands,
 * so g undoes f; on ℕ the hop back from 0 falls off the strip: g(0) ∉ ℕ, so g is no function ℕ → ℕ.
 */
export function UndoScene({ frame, t }: InvSceneProps) {
  const zY = 100;
  const nY = 236;
  const fP = (i: number) => grow(frame, 4 + i * 3, 16 + i * 3);
  const gP = (i: number) => grow(frame, 34 + i * 3, 46 + i * 3);
  const fall = grow(frame, 62, 74);
  return (
    <svg viewBox={INV_VIEW} style={{ width: "100%", height: "100%" }}>
      <Strip from={-3} to={4} y={zY} label={t.zLabel ?? "ℤ"} />
      <Strip from={0} to={4} y={nY} label={t.nLabel ?? "ℕ"} />
      {map(range(-3, 4), (n, i) => <Hop key={`zf${n}`} a={n} b={n + 1} y={zY} p={fP(i)} under={false} />)}
      {map(range(-3, 4), (n, i) => <Hop key={`zg${n}`} a={n + 1} b={n} y={zY} p={gP(i)} under />)}
      {map(range(0, 4), (n, i) => <Hop key={`nf${n}`} a={n} b={n + 1} y={nY} p={fP(i + 3)} under={false} />)}
      {map(range(0, 4), (n, i) => <Hop key={`ng${n}`} a={n + 1} b={n} y={nY} p={gP(i + 3)} under />)}
      <Hop a={0} b={-1} y={nY} p={fall} under />
      <g opacity={fall}>
        <circle cx={xOf(-1)} cy={nY} r={18} fill="none" stroke={TONE_HEX.coral} strokeWidth="2.5" strokeDasharray="5 4" />
        <text x={xOf(-1)} y={nY + 6} textAnchor="middle" fill={TONE_HEX.coral} fontSize="16" fontWeight="bold">−1</text>
      </g>
      <Cross cx={xOf(-1)} cy={nY} p={grow(frame, 74, 80)} />
      <text x={SIDE_X} y={zY - 30} fill={TONE_HEX.teal} fontSize="16" fontWeight="bold" opacity={grow(frame, 10, 20)}>{t.fTag}</text>
      <text x={SIDE_X} y={zY + 44} fill={TONE_HEX.gold} fontSize="16" fontWeight="bold" opacity={grow(frame, 40, 50)}>{t.gTag}</text>
      <Stamp x={SIDE_X} y={zY + 4} width={240} text={t.zStamp} tone="teal" p={grow(frame, 56, 66)} />
      <Stamp x={SIDE_X} y={nY + 4} width={240} text={t.nStamp} tone="coral" p={grow(frame, 80, 90)} />
    </svg>
  );
}
