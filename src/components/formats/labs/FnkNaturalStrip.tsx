"use client";

import React, { useId } from "react";
import { includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import type { NatValue, NatWindow } from "./fnk-nat-math";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { BUTTON_ROLE } from "./lab-looks";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkNaturalStripProps {
  readonly win: NatWindow;
  readonly inputsLabel: string;
  readonly valuesLabel: string;
  readonly picked: number | null;
  readonly onPick: (y: number) => void;
}

const TOP = 58;
const BOTTOM = 196;
const R = 15;
const STEP = 54;
const xAt = (n: number) => 120 + n * STEP;

const valueStroke = ({ status, inWindow }: NatValue) =>
  match(status)
    .with("miss", () => "var(--accent-primary)")
    .otherwise(() => (inWindow.length > 1 ? "var(--accent-gold)" : "var(--accent-secondary)"));

const FNK_NATURAL_STRIP = {
  farValue: { y: BOTTOM - 54, textAnchor: "end", fontSize: "12", fill: "var(--ink-muted)" },
  inputDisc: { cy: TOP, r: R, fill: "var(--bg-surface)", stroke: "var(--accent-secondary)", strokeWidth: 2.2 },
  inputLabel: { y: TOP + 5, textAnchor: "middle", fontSize: "14", fontWeight: "700", fill: "var(--ink-primary)" },
  valueHalo: { cy: BOTTOM, r: R + 6, opacity: 0.3 },
  valueDisc: { cy: BOTTOM, r: R, strokeWidth: 2.4 },
  valueLabel: { y: BOTTOM + 5, textAnchor: "middle", fontSize: "14", fontWeight: "700", fill: "var(--ink-primary)" },
  drawing: { className: fnk.stripSvg(), fill: "none" },
  inputsName: { x: 14, y: TOP + 5, fontSize: "13", fontWeight: "700", fill: "var(--accent-secondary)" },
  valuesName: { x: 14, y: BOTTOM + 5, fontSize: "13", fontWeight: "700", fill: "var(--accent-gold)" },
} as const;

interface ValueNodeProps {
  readonly onPick: (y: number) => void;
  readonly v: NatValue;
  readonly picked: number | null;
}

/** One possible value, ringed when nothing reaches it. */
function ValueNode({ onPick, v, picked }: ValueNodeProps) {
  const pickValue = () => onPick(v.y);
  const pressValue = (e: React.KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(v.y);
    }
  };
  const haloFill = picked === v.y ? "var(--accent-gold)" : "transparent";
  const valueFill = v.inWindow.length > 1 ? "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))" : "var(--bg-surface)";
  const valueDash = v.status === "outside" || v.status === "miss" ? "4 3" : undefined;
  return (
    <g
      role={BUTTON_ROLE}
      tabIndex={IN_TAB_ORDER}
      aria-label={String(v.y)}
      className={fnk.node()}
      onClick={pickValue}
      onKeyDown={pressValue}
    >
      <circle cx={xAt(v.y)} {...FNK_NATURAL_STRIP.valueHalo} fill={haloFill} />
      <circle cx={xAt(v.y)} {...FNK_NATURAL_STRIP.valueDisc} fill={valueFill} stroke={valueStroke(v)} strokeDasharray={valueDash} />
      <text x={xAt(v.y)} {...FNK_NATURAL_STRIP.valueLabel}>
        {v.y}
      </text>
    </g>
  );
}

interface ArgumentNodeProps {
  readonly x: number;
}

/** One input, lit when picked. */
function ArgumentNode({ x }: ArgumentNodeProps) {
  return (
    <g>
      <circle cx={xAt(x)} {...FNK_NATURAL_STRIP.inputDisc} />
      <text x={xAt(x)} {...FNK_NATURAL_STRIP.inputLabel}>
        {x}
      </text>
    </g>
  );
}

/** Arguments 0 … n − 1 on top, values 0 … n − 1 below, an arrow from each x to f(x). */
export function FnkNaturalStrip({ win, inputsLabel, valuesLabel, picked, onPick }: FnkNaturalStripProps) {
  const uid = useId().replace(/:/g, "");
  const n = win.values.length;
  const width = xAt(n - 1) + 70;
  const into = picked === null ? [] : (win.values[picked]?.inWindow ?? []);

  const arrowHeads = map(["idle", "pick"], (tone) => {
    const headFill = tone === "pick" ? "var(--accent-gold)" : "var(--ink-secondary)";
    const headId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={headFill} />;
  });
  const arrowPaths = map(win.arrows, ({ x, isInside, y }) => {
    const isHot = includes(into, x);
    const tone = isHot ? "pick" : "idle";
    const stroke = isHot ? "var(--accent-gold)" : "var(--ink-secondary)";
    const end = isInside ? { x: xAt(y), y: BOTTOM - R - 5 } : { x: width - 10, y: BOTTOM - 46 };
    const arrowWidth = isHot ? 3 : 1.8;
    const arrowDash = isInside ? undefined : "5 4";
    const farValueX = width - 12;
    const outsideLabel = !isInside ? (
      <text x={farValueX} {...FNK_NATURAL_STRIP.farValue}>
        {y}
      </text>
    ) : null;
    const arrow = { d: `M${xAt(x)} ${TOP + R + 2} L${end.x} ${end.y}`, markerEnd: `url(#${uid}-${tone})` };
    return (
      <g key={x}>
        <path {...arrow} stroke={stroke} strokeWidth={arrowWidth} strokeDasharray={arrowDash} />
        {outsideLabel}
      </g>
    );
  });
  const argumentNodes = map(win.arrows, ({ x }) => <ArgumentNode key={x} x={x} />);
  const valueNodes = map(win.values, (v) => <ValueNode key={v.y} onPick={onPick} v={v} picked={picked} />);
  const drawingViewBox = `0 0 ${width} 250`;
  return (
    <div className={fnk.stripScroll()}>
      <svg viewBox={drawingViewBox} {...FNK_NATURAL_STRIP.drawing}>
        <defs>{arrowHeads}</defs>
        <text {...FNK_NATURAL_STRIP.inputsName}>{inputsLabel}</text>
        <text {...FNK_NATURAL_STRIP.valuesName}>{valuesLabel}</text>

        {arrowPaths}

        {argumentNodes}

        {valueNodes}
      </svg>
    </div>
  );
}
