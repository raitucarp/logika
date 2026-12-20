"use client";

import React from "react";
import { filter, isEmpty, join, map, range, startsWith } from "lodash-es";
import type { RelSetMatConfig, RelSetMatRelation } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { pairTex, subsetTex, type CellTest } from "./relset-math";
import { useRelSetMat } from "./use-relset-mat";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { relSet as s } from "./RelSetLabs.styles";

const splitKey = (key: string) => map(key.split("-"), Number);

interface ResultPanelProps {
  readonly mode: ReturnType<typeof useRelSetMat>["mode"];
  readonly config: RelSetMatConfig;
  readonly allKeys: string[];
  readonly found: string[];
  readonly revealAll: () => void;
  readonly restart: () => void;
}

/** How many pairs came through, and the exercise to solve. */
export function ResultPanel({ mode, config, allKeys, found, revealAll, restart }: ResultPanelProps) {
  const countLabel = mode === "explore" ? config.countLabel : config.foundLabel;
  const countTex = mode === "explore" ? String(allKeys.length) : `${found.length} \\;/\\; ${allKeys.length}`;
  const progressStyle: React.CSSProperties = { width: `${(found.length / Math.max(1, allKeys.length)) * 100}%` };
  const progressBar =
    mode === "exercise" ? (
      <div className={s.progress()}>
        <div className={s.progressFill()} style={progressStyle} />
      </div>
    ) : null;
  const exerciseControls =
    mode === "exercise" ? (
      <div className={s.controlGroup()}>
        <button type={BUTTON_TYPE} onClick={revealAll} className={LAB_BUTTONS.outlined}>
          {config.revealLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={restart} className={LAB_BUTTONS.outlined}>
          {config.resetLabel}
        </button>
      </div>
    ) : null;
  return (
    <div className={s.panel()}>
      <LabelledRow className={s.count()} label={countLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <MathTex tex={countTex} />
        {progressBar}
      </LabelledRow>
      {exerciseControls}
    </div>
  );
}

interface MatReadoutProps {
  readonly config: RelSetMatConfig;
  readonly mode: ReturnType<typeof useRelSetMat>["mode"];
  readonly relation: RelSetMatRelation;
  readonly result: ReturnType<typeof useRelSetMat>["result"];
  readonly focusKey: string | null;
  readonly subsets: string[][];
  readonly test: CellTest;
  readonly found: string[];
  readonly missKey: string | null;
}

/** What the tile pointed at says, and the verdict on the last pick. */
export function MatReadout({ config, mode, relation, result, focusKey, subsets, test, found, missKey }: MatReadoutProps) {
  const claimTex = (i: number, j: number) =>
    `${subsetTex(subsets[i])} ${test(i, j) ? relation.symbolTex : relation.notSymbolTex} ${subsetTex(subsets[j])}`;
  /** In the exercise the verdict stays hidden until the tile has been tried. */
  const isRevealed = (key: string) => mode === "explore" || found.includes(key) || key === missKey;
  const focusTexOf = (key: string) => {
    const [i, j] = splitKey(key);
    return isRevealed(key) ? claimTex(i, j) : `${pairTex(subsetTex(subsets[i]), subsetTex(subsets[j]))} \\;?`;
  };
  const focusTex = focusKey ? focusTexOf(focusKey) : null;
  const readoutClassName = s.readout({ tone: focusTex === null ? "idle" : "outsider" });
  const readoutBody = focusTex === null ? <RichMathText text={config.pickPrompt} /> : <MathTex tex={focusTex} />;
  const modeNote = mode === "explore" ? relation.note : config.exercisePrompt;
  const resultText = result === "hit" ? config.hitNote : config.missNote;
  const resultFeedbackClassName = s.feedback({ ok: result === "hit" });
  const resultNote = mode === "exercise" && result ? <RichLine className={resultFeedbackClassName} text={resultText} /> : null;
  return (
    <div className={s.panel()}>
      <div className={readoutClassName}>{readoutBody}</div>
      <RichLine className={s.note()} text={modeNote} />
      {resultNote}
    </div>
  );
}

interface PairListingProps {
  readonly subsets: string[][];
  readonly shown: string[];
  readonly config: RelSetMatConfig;
}

/** The pairs of the relation, one line for every first member. */
export function PairListing({ subsets, shown, config }: PairListingProps) {
  const lines = filter(
    map(range(subsets.length), (i) =>
      join(
        map(
          filter(shown, (k) => startsWith(k, `${i}-`)),
          (k) => pairTex(subsetTex(subsets[i]), subsetTex(subsets[splitKey(k)[1]])),
        ),
        ",\\; ",
      ),
    ),
    (line) => !isEmpty(line),
  );
  const groupLines = map(lines, (line) => <FormulaBox key={line} className={s.groupLine()} tex={line} />);
  return (
    <div className={LAB_STACKS.close}>
      <div className={LAB_LOOKS.smallCapsLabel}>{config.listingLabel}</div>
      <div className={s.listing()}>{groupLines}</div>
    </div>
  );
}
