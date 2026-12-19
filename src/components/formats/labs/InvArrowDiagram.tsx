"use client";

import React, { useId } from "react";
import { includes, map, max } from "lodash-es";
import { match } from "ts-pattern";
import type { InvMember } from "@/data/schema/inverses-lab";
import type { Table } from "./inv-math";
import { inv } from "./InversesLabs.styles";

interface InvArrowDiagramProps {
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
  readonly f: Table;
  readonly g: Table;
  /** Signs whose trip A → B → A fails, and spellings whose trip B → A → B fails. */
  readonly lostSigns: string[];
  readonly lostSpellings: string[];
  readonly unreached: string[];
  readonly domainLabel: string;
  readonly codomainLabel: string;
  readonly selected?: string | null;
  readonly onSign?: (id: string) => void;
  readonly onSpelling?: (id: string) => void;
}

const W = 420;
const LEFT = 130;
const RIGHT = 290;
const TOP = 58;
const GAP = 48;
const NODE = { w: 50, h: 28 };
const rowY = (i: number) => TOP + i * GAP;

type Tone = "forth" | "back" | "warn";
const TONE_COLOR: Record<Tone, string> = {
  forth: "var(--ink-secondary)",
  back: "var(--accent-gold)",
  warn: "var(--accent-primary)",
};
const TONES: Tone[] = ["forth", "back", "warn"];

const press = (fn: () => void) => (e: React.KeyboardEvent) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  fn();
};

/** Lontara signs on the left, Latin spellings on the right; f arrows bow up, g arrows come back bowing down. */
export function InvArrowDiagram(props: InvArrowDiagramProps) {
  const { signs, spellings, f, g, lostSigns, lostSpellings, unreached, domainLabel, codomainLabel, selected = null, onSign, onSpelling } = props;
  const uid = useId().replace(/:/g, "");
  const rows = max([signs.length, spellings.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 40;
  const signY = (id: string) => rowY(map(signs, "id").indexOf(id));
  const spellY = (id: string) => rowY(map(spellings, "id").indexOf(id));
  const isReadOnly = !onSign;
  const [x1, x2] = [LEFT + NODE.w / 2 + 3, RIGHT - NODE.w / 2 - 3];

  const arrowHeads = map(TONES, (tone) => (
    <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={TONE_COLOR[tone]} />
    </marker>
  ));
  const forthArrows = map(signs, ({ id }) => {
    const to = f[id];
    if (!includes(map(spellings, "id"), to)) return null;
    const [ya, yb] = [signY(id), spellY(to)];
    return <path key={`f-${id}`} d={`M${x1} ${ya - 4} C${LEFT + 70} ${ya - 22} ${RIGHT - 70} ${yb - 22} ${x2 - 2} ${yb - 6}`} stroke={TONE_COLOR.forth} strokeWidth={2} markerEnd={`url(#${uid}-forth)`} />;
  });
  const backArrows = map(spellings, ({ id }) => {
    const to = g[id];
    if (!includes(map(signs, "id"), to)) return null;
    const tone: Tone = includes(lostSpellings, id) ? "warn" : "back";
    const [yb, ya] = [spellY(id), signY(to)];
    return <path key={`g-${id}`} d={`M${x2} ${yb + 5} C${RIGHT - 70} ${yb + 24} ${LEFT + 70} ${ya + 24} ${x1 + 2} ${ya + 7}`} stroke={TONE_COLOR[tone]} strokeWidth={2.6} strokeDasharray="7 4" markerEnd={`url(#${uid}-${tone})`} />;
  });
  const signNodes = map(signs, ({ id, name }, i) => {
    const isLost = includes(lostSigns, id);
    const nodeRole = isReadOnly ? undefined : "button";
    const nodeTabIndex = isReadOnly ? undefined : 0;
    const clickSign = () => onSign?.(id);
    const pressSign = isReadOnly ? undefined : press(() => onSign?.(id));
    const signStroke = isLost ? "var(--accent-primary)" : "var(--accent-secondary)";
    const signStrokeWidth = isLost ? 3 : 2.2;
    return (
      <g key={id} role={nodeRole} tabIndex={nodeTabIndex} aria-label={name} className={inv.node({ readOnly: isReadOnly })} onClick={clickSign} onKeyDown={pressSign}>
        <rect x={LEFT - NODE.w / 2} y={rowY(i) - NODE.h / 2} width={NODE.w} height={NODE.h} rx={NODE.h / 2} fill="color-mix(in srgb, #d9b56a 35%, var(--bg-surface))" stroke={signStroke} strokeWidth={signStrokeWidth} />
        <text x={LEFT} y={rowY(i) + 5} textAnchor="middle" fontSize="15" fontWeight="700" fontStyle="italic" fill="var(--ink-primary)">{id}</text>
        <text x={LEFT - NODE.w / 2 - 8} y={rowY(i) + 5} textAnchor="end" fontSize="13" fontWeight="600" fill="var(--ink-muted)">{name}</text>
      </g>
    );
  });
  const spellingNodes = map(spellings, ({ id, name }, i) => {
    const stroke = match({ isPicked: selected === id, isLost: includes(lostSpellings, id) })
      .with({ isPicked: false, isLost: true }, () => "var(--accent-primary)")
      .otherwise(() => "var(--accent-gold)");
    const nodeRole = isReadOnly ? undefined : "button";
    const nodeTabIndex = isReadOnly ? undefined : 0;
    const clickSpelling = () => onSpelling?.(id);
    const pressSpelling = isReadOnly ? undefined : press(() => onSpelling?.(id));
    const haloFill = selected === id ? "var(--accent-gold)" : "transparent";
    const spellingStrokeWidth = includes(lostSpellings, id) ? 3 : 2.2;
    const spellingDash = includes(unreached, id) ? "5 3" : undefined;
    return (
      <g key={id} role={nodeRole} tabIndex={nodeTabIndex} aria-label={name} className={inv.node({ readOnly: isReadOnly })} onClick={clickSpelling} onKeyDown={pressSpelling}>
        <rect x={RIGHT - NODE.w / 2 - 5} y={rowY(i) - NODE.h / 2 - 5} width={NODE.w + 10} height={NODE.h + 10} rx={8} fill={haloFill} opacity={0.35} />
        <rect x={RIGHT - NODE.w / 2} y={rowY(i) - NODE.h / 2} width={NODE.w} height={NODE.h} rx={4} fill="var(--bg-surface)" stroke={stroke} strokeWidth={spellingStrokeWidth} strokeDasharray={spellingDash} />
        <text x={RIGHT} y={rowY(i) + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink-primary)">{id}</text>
        <text x={RIGHT + NODE.w / 2 + 8} y={rowY(i) + 5} fontSize="13" fontWeight="600" fill="var(--ink-muted)">{name}</text>
      </g>
    );
  });
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className={inv.diagramSvg()} fill="none">
      <defs>
        {arrowHeads}
      </defs>
      <text x={LEFT} y={24} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--accent-secondary)">{domainLabel}</text>
      <text x={RIGHT} y={24} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--accent-gold)">{codomainLabel}</text>

      {forthArrows}
      {backArrows}

      {signNodes}
      {spellingNodes}
    </svg>
  );
}
