"use client";

import React, { useId } from "react";
import { includes, map, max } from "lodash-es";
import type { InvMember } from "@/data/schema/inverses-lab";
import type { Table } from "./inv-math";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { LEFT, RIGHT, TOP, GAP, NODE, rowY, type Tone, TONE_COLOR, INV_ARROW_STEPS, SpellingNode, SignNode } from "./InvArrowDiagram-parts";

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

const TONES: Tone[] = ["forth", "back", "warn"];

/** Lontara signs on the left, Latin spellings on the right; f arrows bow up, g arrows come back bowing down. */
export function InvArrowDiagram(props: InvArrowDiagramProps) {
  const {
    signs,
    spellings,
    f,
    g,
    lostSigns,
    lostSpellings,
    unreached,
    domainLabel,
    codomainLabel,
    selected = null,
    onSign,
    onSpelling,
  } = props;
  const uid = useId().replace(/:/g, "");
  const rows = max([signs.length, spellings.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 40;
  const signY = (id: string) => rowY(map(signs, "id").indexOf(id));
  const spellY = (id: string) => rowY(map(spellings, "id").indexOf(id));
  const isReadOnly = !onSign;
  const [x1, x2] = [LEFT + NODE.w / 2 + 3, RIGHT - NODE.w / 2 - 3];

  const arrowHeads = map(TONES, (tone) => {
    const headId = `${uid}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={TONE_COLOR[tone]} />;
  });
  const forthArrows = map(signs, ({ id }) => {
    const to = f[id];
    if (!includes(map(spellings, "id"), to)) return null;
    const [ya, yb] = [signY(id), spellY(to)];
    const forthKey = `f-${id}`;
    const forth = {
      d: `M${x1} ${ya - 4} C${LEFT + 70} ${ya - 22} ${RIGHT - 70} ${yb - 22} ${x2 - 2} ${yb - 6}`,
      markerEnd: `url(#${uid}-forth)`,
    };
    return <path key={forthKey} {...forth} {...INV_ARROW_STEPS.forth} />;
  });
  const backArrows = map(spellings, ({ id }) => {
    const to = g[id];
    if (!includes(map(signs, "id"), to)) return null;
    const tone: Tone = includes(lostSpellings, id) ? "warn" : "back";
    const [yb, ya] = [spellY(id), signY(to)];
    const backKey = `g-${id}`;
    const back = {
      d: `M${x2} ${yb + 5} C${RIGHT - 70} ${yb + 24} ${LEFT + 70} ${ya + 24} ${x1 + 2} ${ya + 7}`,
      markerEnd: `url(#${uid}-${tone})`,
    };
    return <path key={backKey} {...back} stroke={TONE_COLOR[tone]} {...INV_ARROW_STEPS.back} />;
  });
  const signNodes = map(signs, ({ id, name }, i) => (
    <SignNode key={id} lostSigns={lostSigns} id={id} isReadOnly={isReadOnly} onSign={onSign} i={i} name={name} />
  ));
  const spellingNodes = map(spellings, ({ id, name }, i) => (
    <SpellingNode
      key={id}
      selected={selected}
      id={id}
      lostSpellings={lostSpellings}
      isReadOnly={isReadOnly}
      onSpelling={onSpelling}
      unreached={unreached}
      i={i}
      name={name}
    />
  ));
  const drawingViewBox = `0 0 ${W} ${height}`;
  return (
    <svg viewBox={drawingViewBox} {...INV_ARROW_STEPS.drawing}>
      <defs>{arrowHeads}</defs>
      <text {...INV_ARROW_STEPS.domainName}>{domainLabel}</text>
      <text {...INV_ARROW_STEPS.codomainName}>{codomainLabel}</text>

      {forthArrows}
      {backArrows}

      {signNodes}
      {spellingNodes}
    </svg>
  );
}
