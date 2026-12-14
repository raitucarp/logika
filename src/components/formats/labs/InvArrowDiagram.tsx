"use client";

import React, { useId } from "react";
import { includes, map, max } from "lodash-es";
import { match } from "ts-pattern";
import type { InvMember } from "@/data/schema/inverses-lab";
import type { Table } from "./inv-math";
import { inv } from "./InversesLabs.styles";

interface InvArrowDiagramProps {
  signs: InvMember[];
  spellings: InvMember[];
  f: Table;
  g: Table;
  /** Signs whose trip A → B → A fails, and spellings whose trip B → A → B fails. */
  lostSigns: string[];
  lostSpellings: string[];
  unreached: string[];
  domainLabel: string;
  codomainLabel: string;
  selected?: string | null;
  onSign?: (id: string) => void;
  onSpelling?: (id: string) => void;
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
  const readOnly = !onSign;
  const [x1, x2] = [LEFT + NODE.w / 2 + 3, RIGHT - NODE.w / 2 - 3];

  return (
    <svg viewBox={`0 0 ${W} ${height}`} className={inv.diagramSvg()} fill="none">
      <defs>
        {map(TONES, (tone) => (
          <marker key={tone} id={`${uid}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={TONE_COLOR[tone]} />
          </marker>
        ))}
      </defs>
      <text x={LEFT} y={24} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--accent-secondary)">{domainLabel}</text>
      <text x={RIGHT} y={24} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--accent-gold)">{codomainLabel}</text>

      {map(signs, (s) => {
        const to = f[s.id];
        if (!includes(map(spellings, "id"), to)) return null;
        const [ya, yb] = [signY(s.id), spellY(to)];
        return <path key={`f-${s.id}`} d={`M${x1} ${ya - 4} C${LEFT + 70} ${ya - 22} ${RIGHT - 70} ${yb - 22} ${x2 - 2} ${yb - 6}`} stroke={TONE_COLOR.forth} strokeWidth={2} markerEnd={`url(#${uid}-forth)`} />;
      })}
      {map(spellings, (p) => {
        const to = g[p.id];
        if (!includes(map(signs, "id"), to)) return null;
        const tone: Tone = includes(lostSpellings, p.id) ? "warn" : "back";
        const [yb, ya] = [spellY(p.id), signY(to)];
        return <path key={`g-${p.id}`} d={`M${x2} ${yb + 5} C${RIGHT - 70} ${yb + 24} ${LEFT + 70} ${ya + 24} ${x1 + 2} ${ya + 7}`} stroke={TONE_COLOR[tone]} strokeWidth={2.6} strokeDasharray="7 4" markerEnd={`url(#${uid}-${tone})`} />;
      })}

      {map(signs, (s, i) => {
        const lost = includes(lostSigns, s.id);
        return (
          <g key={s.id} role={readOnly ? undefined : "button"} tabIndex={readOnly ? undefined : 0} aria-label={s.name} className={inv.node({ readOnly })} onClick={() => onSign?.(s.id)} onKeyDown={readOnly ? undefined : press(() => onSign?.(s.id))}>
            <rect x={LEFT - NODE.w / 2} y={rowY(i) - NODE.h / 2} width={NODE.w} height={NODE.h} rx={NODE.h / 2} fill="color-mix(in srgb, #d9b56a 35%, var(--bg-surface))" stroke={lost ? "var(--accent-primary)" : "var(--accent-secondary)"} strokeWidth={lost ? 3 : 2.2} />
            <text x={LEFT} y={rowY(i) + 5} textAnchor="middle" fontSize="15" fontWeight="700" fontStyle="italic" fill="var(--ink-primary)">{s.id}</text>
            <text x={LEFT - NODE.w / 2 - 8} y={rowY(i) + 5} textAnchor="end" fontSize="13" fontWeight="600" fill="var(--ink-muted)">{s.name}</text>
          </g>
        );
      })}
      {map(spellings, (p, i) => {
        const stroke = match({ picked: selected === p.id, lost: includes(lostSpellings, p.id) })
          .with({ picked: false, lost: true }, () => "var(--accent-primary)")
          .otherwise(() => "var(--accent-gold)");
        return (
          <g key={p.id} role={readOnly ? undefined : "button"} tabIndex={readOnly ? undefined : 0} aria-label={p.name} className={inv.node({ readOnly })} onClick={() => onSpelling?.(p.id)} onKeyDown={readOnly ? undefined : press(() => onSpelling?.(p.id))}>
            <rect x={RIGHT - NODE.w / 2 - 5} y={rowY(i) - NODE.h / 2 - 5} width={NODE.w + 10} height={NODE.h + 10} rx={8} fill={selected === p.id ? "var(--accent-gold)" : "transparent"} opacity={0.35} />
            <rect x={RIGHT - NODE.w / 2} y={rowY(i) - NODE.h / 2} width={NODE.w} height={NODE.h} rx={4} fill="var(--bg-surface)" stroke={stroke} strokeWidth={includes(lostSpellings, p.id) ? 3 : 2.2} strokeDasharray={includes(unreached, p.id) ? "5 3" : undefined} />
            <text x={RIGHT} y={rowY(i) + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink-primary)">{p.id}</text>
            <text x={RIGHT + NODE.w / 2 + 8} y={rowY(i) + 5} fontSize="13" fontWeight="600" fill="var(--ink-muted)">{p.name}</text>
          </g>
        );
      })}
    </svg>
  );
}
