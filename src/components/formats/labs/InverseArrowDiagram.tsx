"use client";

import React, { useId } from "react";
import { includes, map, max } from "lodash-es";
import type { InverseMember } from "@/data/schema/inverses-lab";
import type { Table } from "./inverse-map";
import { ArrowheadMarker } from "./ArrowheadMarker";
import { SpellingNode, SignNode } from "./InverseArrowDiagram-parts";
import { LEFT, RIGHT, TOP, GAP, NODE, rowY, type Tone, TONE_COLOR, INVERSE_ARROW_STEPS } from "./inverse-arrow-steps";

interface InverseArrowDiagramProps {
  readonly signs: InverseMember[];
  readonly spellings: InverseMember[];
  readonly firstTable: Table;
  readonly secondTable: Table;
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

const DRAWING_WIDTH = 420;

const TONES: Tone[] = ["forth", "back", "warn"];

/** Lontara signs on the left, Latin spellings on the right; f arrows bow up, g arrows come back bowing down. */
export function InverseArrowDiagram(props: InverseArrowDiagramProps) {
  const {
    signs,
    spellings,
    firstTable,
    secondTable,
    lostSigns,
    lostSpellings,
    unreached,
    domainLabel,
    codomainLabel,
    selected = null,
    onSign,
    onSpelling,
  } = props;
  const uniqueIdentifier = useId().replace(/:/g, "");
  const rows = max([signs.length, spellings.length, 1]) ?? 1;
  const height = TOP + (rows - 1) * GAP + 40;
  const signY = (id: string) => rowY(map(signs, "id").indexOf(id));
  const spellY = (id: string) => rowY(map(spellings, "id").indexOf(id));
  const isReadOnly = !onSign;
  const [x1, x2] = [LEFT + NODE.width / 2 + 3, RIGHT - NODE.width / 2 - 3];
  const renderArrowHead = (tone: Tone) => {
    const headId = `${uniqueIdentifier}-${tone}`;
    return <ArrowheadMarker key={tone} id={headId} color={TONE_COLOR[tone]} />;
  };

  const arrowHeads = map(TONES, renderArrowHead);
  const renderForthArrow = ({ id }: InverseMember) => {
    const to = firstTable[id];
    if (!includes(map(spellings, "id"), to)) return null;
    const [ya, spellingY] = [signY(id), spellY(to)];
    const forthKey = `f-${id}`;
    const forth = {
      d: `M${x1} ${ya - 4} C${LEFT + 70} ${ya - 22} ${RIGHT - 70} ${spellingY - 22} ${x2 - 2} ${spellingY - 6}`,
      markerEnd: `url(#${uniqueIdentifier}-forth)`,
    };
    return <path key={forthKey} {...forth} {...INVERSE_ARROW_STEPS.forth} />;
  };
  const forthArrows = map(signs, renderForthArrow);
  const renderBackArrow = ({ id }: InverseMember) => {
    const to = secondTable[id];
    if (!includes(map(signs, "id"), to)) return null;
    const tone: Tone = includes(lostSpellings, id) ? "warn" : "back";
    const [spellingY, ya] = [spellY(id), signY(to)];
    const backKey = `g-${id}`;
    const back = {
      d: `M${x2} ${spellingY + 5} C${RIGHT - 70} ${spellingY + 24} ${LEFT + 70} ${ya + 24} ${x1 + 2} ${ya + 7}`,
      markerEnd: `url(#${uniqueIdentifier}-${tone})`,
    };
    return <path key={backKey} {...back} stroke={TONE_COLOR[tone]} {...INVERSE_ARROW_STEPS.back} />;
  };
  const backArrows = map(spellings, renderBackArrow);
  const renderSignNode = ({ id, name }: InverseMember, index: number) => (
    <SignNode
      key={id}
      lostSigns={lostSigns}
      id={id}
      isReadOnly={isReadOnly}
      onSign={onSign}
      rowIndex={index}
      name={name}
    />
  );
  const signNodes = map(signs, renderSignNode);
  const renderSpellingNode = ({ id, name }: InverseMember, index: number) => (
    <SpellingNode
      key={id}
      selected={selected}
      id={id}
      lostSpellings={lostSpellings}
      isReadOnly={isReadOnly}
      onSpelling={onSpelling}
      unreached={unreached}
      rowIndex={index}
      name={name}
    />
  );
  const spellingNodes = map(spellings, renderSpellingNode);
  const drawingViewBox = `0 0 ${DRAWING_WIDTH} ${height}`;
  return (
    <svg viewBox={drawingViewBox} {...INVERSE_ARROW_STEPS.drawing}>
      <defs>{arrowHeads}</defs>
      <text {...INVERSE_ARROW_STEPS.domainName}>{domainLabel}</text>
      <text {...INVERSE_ARROW_STEPS.codomainName}>{codomainLabel}</text>

      {forthArrows}
      {backArrows}

      {signNodes}
      {spellingNodes}
    </svg>
  );
}
