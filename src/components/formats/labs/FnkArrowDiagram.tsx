"use client";

import React, { useId } from "react";
import { includes, map, max, some } from "lodash-es";
import { match } from "ts-pattern";
import type { FnkMember } from "@/data/schema/function-kinds-lab";
import type { Assignment, KindVerdict } from "./fnk-kind-math";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkArrowDiagramProps {
  readonly dancers: FnkMember[];
  /** The codomain as shown (rolled mats are left out). */
  readonly mats: FnkMember[];
  /** Mats rolled away from the codomain, drawn faded under the row. */
  readonly rolled?: FnkMember[];
  readonly f: Assignment;
  readonly verdict: KindVerdict;
  readonly domainLabel: string;
  readonly codomainLabel: string;
  readonly selected?: string | null;
  readonly onDancer?: (id: string) => void;
  readonly onMat?: (id: string) => void;
}

const W = 400;
const LEFT = 118;
const RIGHT = 282;
const TOP = 58;
const GAP = 44;
const R = 15;
const rowY = (i: number) => TOP + i * GAP;

type Tone = "idle" | "warn" | "pick";
const TONE_COLOR: Record<Tone, string> = {
  idle: "var(--ink-secondary)",
  warn: "var(--accent-primary)",
  pick: "var(--accent-gold)",
};
const TONES: Tone[] = ["idle", "warn", "pick"];

/** Two ovals like the pictures of the lesson: dancers (A) on the left, mats (B) on the right, f as arrows. */
export function FnkArrowDiagram(props: FnkArrowDiagramProps) {
  const { dancers, mats, rolled = [], f, verdict, domainLabel, codomainLabel, selected = null, onDancer, onMat } = props;
  const uid = useId().replace(/:/g, "");
  const rows = max([dancers.length, mats.length + rolled.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 46;
  const matY = (id: string) => rowY(map(mats, "id").indexOf(id));
  const isShared = (mat: string) => some(verdict.shared, { mat });
  const ovalH = (n: number) => Math.max(1, n - 1) * GAP / 2 + 30;
  const isReadOnly = !onDancer;
  const press = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    fn();
  };

  const arrowHeads = map(TONES, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={TONE_COLOR[tone]} />
    </marker>
  ));
  const arrowPaths = map(dancers, ({ id }, i) => {
    const to = f[id];
    if (!includes(map(mats, "id"), to)) return null;
    const tone: Tone = match({ isPicked: selected === id, isShared: isShared(to) })
      .with({ isPicked: true }, () => "pick" as const)
      .with({ isShared: true }, () => "warn" as const)
      .otherwise(() => "idle" as const);
    const [y1, y2] = [rowY(i), matY(to)];
    const arrowWidth = tone === "idle" ? 2 : 3;
    return (
      <path key={id} d={`M${LEFT + R + 2} ${y1} C${LEFT + 80} ${y1} ${RIGHT - 80} ${y2} ${RIGHT - R - 6} ${y2}`} stroke={TONE_COLOR[tone]} strokeWidth={arrowWidth} markerEnd={`url(#${uid}-${tone})`} />
    );
  });
  const dancerNodes = map(dancers, ({ id, name }, i) => {
    const nodeRole = isReadOnly ? undefined : "button";
    const nodeTabIndex = isReadOnly ? undefined : 0;
    const clickDancer = () => onDancer?.(id);
    const pressDancer = isReadOnly ? undefined : press(() => onDancer?.(id));
    const dancerFill = selected === id ? "var(--accent-gold)" : "transparent";
    const dancerStroke = selected === id ? "var(--accent-gold)" : "var(--accent-secondary)";
    return (
      <g key={id} role={nodeRole} tabIndex={nodeTabIndex} aria-label={name} className={fnk.node({ readOnly: isReadOnly })} onClick={clickDancer} onKeyDown={pressDancer}>
        <circle cx={LEFT} cy={rowY(i)} r={R + 5} fill={dancerFill} opacity={0.35} />
        <circle cx={LEFT} cy={rowY(i)} r={R} fill="var(--bg-surface)" stroke={dancerStroke} strokeWidth={2.4} />
        <text x={LEFT} y={rowY(i) + 5} textAnchor="middle" fontSize="16" fontWeight="700" fontStyle="italic" fill="var(--ink-primary)">{id}</text>
        <text x={LEFT - R - 10} y={rowY(i) + 4} textAnchor="end" fontSize="15" fontWeight="600" fill="var(--ink-muted)">{name}</text>
      </g>
    );
  });
  const matNodes = map(mats, ({ id, name }, i) => {
    const isEmptyMat = includes(verdict.emptyMats, id);
    const stroke = match({ isEmptyMat, isShared: isShared(id) })
      .with({ isEmptyMat: true }, () => "var(--accent-primary)")
      .with({ isShared: true }, () => "var(--accent-gold)")
      .otherwise(() => "var(--accent-secondary)");
    const nodeRole = isReadOnly ? undefined : "button";
    const nodeTabIndex = isReadOnly ? undefined : 0;
    const clickMat = () => onMat?.(id);
    const pressMat = isReadOnly ? undefined : press(() => onMat?.(id));
    const matFill = isShared(id) ? "color-mix(in srgb, var(--accent-gold) 30%, var(--bg-surface))" : "var(--bg-surface)";
    const matDash = isEmptyMat ? "4 3" : undefined;
    const matTextFill = isEmptyMat ? "var(--accent-primary)" : "var(--ink-muted)";
    return (
      <g key={id} role={nodeRole} tabIndex={nodeTabIndex} aria-label={name} className={fnk.node({ readOnly: isReadOnly })} onClick={clickMat} onKeyDown={pressMat}>
        <rect x={RIGHT - R} y={rowY(i) - R + 2} width={R * 2} height={R * 2 - 4} rx={5} fill={matFill} stroke={stroke} strokeWidth={2.4} strokeDasharray={matDash} />
        <text x={RIGHT} y={rowY(i) + 5} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink-primary)">{id}</text>
        <text x={RIGHT + R + 10} y={rowY(i) + 5} fontSize="15" fontWeight="600" fill={matTextFill}>{name}</text>
      </g>
    );
  });
  const rolledMats = map(rolled, ({ id, name }, i) => (
    <g key={id} opacity={0.4}>
      <rect x={RIGHT - R} y={rowY(mats.length + i) - 8} width={R * 2} height={16} rx={8} stroke="var(--ink-muted)" strokeWidth={1.6} strokeDasharray="3 3" />
      <text x={RIGHT + R + 10} y={rowY(mats.length + i) + 5} fontSize="15" fill="var(--ink-muted)">{name}</text>
    </g>
  ));
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className={fnk.diagramSvg()} fill="none">
      <defs>
        {arrowHeads}
      </defs>
      <text x={LEFT} y={22} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--accent-secondary)">{domainLabel}</text>
      <text x={RIGHT} y={22} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--accent-gold)">{codomainLabel}</text>
      <ellipse cx={LEFT} cy={rowY((dancers.length - 1) / 2)} rx={40} ry={ovalH(dancers.length)} stroke="var(--accent-secondary)" strokeWidth={2} opacity={0.5} />
      <ellipse cx={RIGHT} cy={rowY((Math.max(mats.length, 1) - 1) / 2)} rx={40} ry={ovalH(mats.length)} stroke="var(--accent-gold)" strokeWidth={2} opacity={0.6} />

      {arrowPaths}

      {dancerNodes}

      {matNodes}

      {rolledMats}
    </svg>
  );
}
