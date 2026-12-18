import React from "react";
import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const CORAL = "var(--accent-primary)";
const TEAL = "var(--accent-secondary)";
const GOLD = "var(--accent-gold)";
const tint = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/** Step 1 · two carved posts (first is tall, second is short) joined by a one-way plank. */
function PairPosts() {
  return (
    <>
      <line x1="14" y1="66" x2="106" y2="66" stroke="var(--border-strong)" strokeWidth="1.4" />
      <rect x="26" y="20" width="12" height="46" rx="3" fill={tint(CORAL, 30)} stroke={CORAL} />
      <rect x="82" y="38" width="12" height="28" rx="3" fill={tint(TEAL, 30)} stroke={TEAL} />
      <path d="M40 42 H78 M72 37 L79 42 L72 47" stroke={GOLD} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="32" cy="16" r="4" fill={CORAL} stroke="none" />
      <circle cx="88" cy="34" r="4" fill={TEAL} stroke="none" />
    </>
  );
}

/** Step 2 · nested chest {{a}, {a, b}}: the first member sits in both inner boxes. */
function NestedChest() {
  return (
    <>
      <rect x="10" y="14" width="100" height="58" rx="10" stroke={GOLD} strokeWidth="2" fill={tint(GOLD, 10)} />
      <rect x="18" y="26" width="30" height="36" rx="7" stroke={CORAL} fill={tint(CORAL, 14)} />
      <rect x="56" y="26" width="46" height="36" rx="7" stroke={TEAL} fill={tint(TEAL, 14)} />
      <circle cx="33" cy="44" r="5" fill={CORAL} stroke="none" />
      <circle cx="69" cy="44" r="5" fill={CORAL} stroke="none" />
      <circle cx="89" cy="44" r="5" fill={TEAL} stroke="none" />
    </>
  );
}

/** Step 3 · two piers at right angles: A runs down the left side, B along the far side. */
function TwoPiers() {
  const rowLamps = map([38, 58], (y) => <circle key={y} cx="24" cy={y} r="4.5" fill={CORAL} stroke="none" />);
  const columnLamps = map([48, 72, 96], (x) => <circle key={x} cx={x} cy="16" r="4.5" fill={TEAL} stroke="none" />);
  return (
    <>
      <path d="M24 16 V72" stroke={CORAL} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M24 16 H106" stroke={TEAL} strokeWidth="3.2" strokeLinecap="round" />
      {rowLamps}
      {columnLamps}
    </>
  );
}

/** Step 4 · the bridge floor: one plank for every pair, 2 rows × 3 columns = 6 planks. */
function GridFloor() {
  const cells = flatMap(range(2), (r) => map(range(3), (c) => ({ r, c })));
  const gridTiles = map(cells, ({ r, c }) => {
    const tileFill = tint(r === 0 ? CORAL : TEAL, 22 + c * 10);
    return (
      <rect
        key={`${r}-${c}`}
        x={38 + c * 24}
        y={28 + r * 20}
        width="20"
        height="16"
        rx="3"
        fill={tileFill}
        stroke={GOLD}
        strokeWidth="1.2"
      />
    );
  });
  return (
    <>
      <path d="M24 16 V72 M24 16 H106" stroke="var(--border-strong)" strokeWidth="1.6" />
      {gridTiles}
    </>
  );
}

/** Step 5 · a lantern tower of 2 × 2 × 2 = 8 triples, drawn as an isometric cube. */
function LanternCube() {
  const pts = flatMap(range(2), (z) => flatMap(range(2), (y) => map(range(2), (x) => ({ x, y, z }))));
  const iso = ({ x, y, z }: { readonly x: number; readonly y: number; readonly z: number }) => ({ cx: 46 + x * 26 + z * 14, cy: 60 - y * 26 - z * 12 });
  const cubeLanterns = map(pts, (p) => {
    const { cx, cy } = iso(p);
    const lanternFill = p.x === 0 ? CORAL : TEAL;
    return <circle key={`${p.x}${p.y}${p.z}`} cx={cx} cy={cy} r="4.6" fill={lanternFill} stroke={GOLD} strokeWidth="1" />;
  });
  return (
    <>
      <path d="M46 60 H72 L86 48 V22 H60 L46 34 Z M72 60 V34 H46 M72 34 L86 22" stroke="var(--border-strong)" strokeWidth="1.2" />
      {cubeLanterns}
    </>
  );
}

export function CoordinateBridgeDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <PairPosts />)
    .with(2, () => <NestedChest />)
    .with(3, () => <TwoPiers />)
    .with(4, () => <GridFloor />)
    .otherwise(() => <LanternCube />);
}
