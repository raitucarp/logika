"use client";

import React from "react";
import { filter, isEmpty, join, map, range, startsWith } from "lodash-es";
import type { RelationSetMaterialConfiguration, RelationSetMaterialRelation } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { pairTex, subsetTex, type CellTest } from "./relation-set-math";
import { useRelationSetMaterial } from "./use-relation-set-rug";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { relationSet as otherRelationSet } from "./RelationSetLabs.styles";

const splitKey = (key: string) => map(key.split("-"), Number);

interface ResultPanelProps {
  readonly mode: ReturnType<typeof useRelationSetMaterial>["mode"];
  readonly configuration: RelationSetMaterialConfiguration;
  readonly allKeys: string[];
  readonly found: string[];
  readonly revealAll: () => void;
  readonly restart: () => void;
}

/** How many pairs came through, and the exercise to solve. */
export function ResultPanel({ mode, configuration, allKeys, found, revealAll, restart }: ResultPanelProps) {
  const countLabel = mode === "explore" ? configuration.countLabel : configuration.foundLabel;
  const countTex = mode === "explore" ? String(allKeys.length) : `${found.length} \\;/\\; ${allKeys.length}`;
  const progressStyle: React.CSSProperties = { width: `${(found.length / Math.max(1, allKeys.length)) * 100}%` };
  const progressBar =
    mode === "exercise" ? (
      <div className={otherRelationSet.progress()}>
        <div className={otherRelationSet.progressFill()} style={progressStyle} />
      </div>
    ) : null;
  const exerciseControls =
    mode === "exercise" ? (
      <div className={otherRelationSet.controlGroup()}>
        <button type={BUTTON_TYPE} onClick={revealAll} className={LAB_BUTTONS.outlined}>
          {configuration.revealLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={restart} className={LAB_BUTTONS.outlined}>
          {configuration.resetLabel}
        </button>
      </div>
    ) : null;
  return (
    <div className={otherRelationSet.panel()}>
      <LabelledRow className={otherRelationSet.count()} label={countLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <MathTex tex={countTex} />
        {progressBar}
      </LabelledRow>
      {exerciseControls}
    </div>
  );
}

interface MaterialReadoutProps {
  readonly configuration: RelationSetMaterialConfiguration;
  readonly mode: ReturnType<typeof useRelationSetMaterial>["mode"];
  readonly relation: RelationSetMaterialRelation;
  readonly result: ReturnType<typeof useRelationSetMaterial>["result"];
  readonly focusKey: string | null;
  readonly subsets: string[][];
  readonly test: CellTest;
  readonly found: string[];
  readonly missKey: string | null;
}

/** What the tile pointed at says, and the verdict on the last pick. */
export function MaterialReadout({
  configuration,
  mode,
  relation,
  result,
  focusKey,
  subsets,
  test,
  found,
  missKey,
}: MaterialReadoutProps) {
  const claimTex = (index: number, innerIndex: number) =>
    `${subsetTex(subsets[index])} ${test(index, innerIndex) ? relation.symbolTex : relation.notSymbolTex} ${subsetTex(subsets[innerIndex])}`;
  /** In the exercise the verdict stays hidden until the tile has been tried. */
  const isRevealed = (key: string) => mode === "explore" || found.includes(key) || key === missKey;
  const focusTexOf = (key: string) => {
    const [index, innerIndex] = splitKey(key);
    return isRevealed(key)
      ? claimTex(index, innerIndex)
      : `${pairTex(subsetTex(subsets[index]), subsetTex(subsets[innerIndex]))} \\;?`;
  };
  const focusTex = focusKey ? focusTexOf(focusKey) : null;
  const readoutClassName = otherRelationSet.readout({ tone: focusTex === null ? "idle" : "outsider" });
  const readoutBody = focusTex === null ? <RichMathText text={configuration.pickPrompt} /> : <MathTex tex={focusTex} />;
  const modeNote = mode === "explore" ? relation.note : configuration.exercisePrompt;
  const resultText = result === "hit" ? configuration.hitNote : configuration.missNote;
  const resultFeedbackClassName = otherRelationSet.feedback({ ok: result === "hit" });
  const resultNote =
    mode === "exercise" && result ? <RichLine className={resultFeedbackClassName} text={resultText} /> : null;
  return (
    <div className={otherRelationSet.panel()}>
      <div className={readoutClassName}>{readoutBody}</div>
      <RichLine className={otherRelationSet.note()} text={modeNote} />
      {resultNote}
    </div>
  );
}

interface PairListingProps {
  readonly subsets: string[][];
  readonly shown: string[];
  readonly configuration: RelationSetMaterialConfiguration;
}

const isNotEmptyLine = (line: string) => !isEmpty(line);
const renderGroupLine = (line: string) => <FormulaBox key={line} className={otherRelationSet.groupLine()} tex={line} />;

/** The pairs of the relation, one line for every first member. */
export function PairListing({ subsets, shown, configuration }: PairListingProps) {
  const createLine = (index: number) => {
    const startsWithGroup = (pairKey: string) => startsWith(pairKey, `${index}-`);
    const writePairTex = (pairKey: string) =>
      pairTex(subsetTex(subsets[index]), subsetTex(subsets[splitKey(pairKey)[1]]));
    return join(map(filter(shown, startsWithGroup), writePairTex), ",\\; ");
  };
  const lines = filter(map(range(subsets.length), createLine), isNotEmptyLine);
  const groupLines = map(lines, renderGroupLine);
  return (
    <div className={LAB_STACKS.close}>
      <div className={LAB_LOOKS.smallCapsLabel}>{configuration.listingLabel}</div>
      <div className={otherRelationSet.listing()}>{groupLines}</div>
    </div>
  );
}
