"use client";

import React from "react";
import { join, map, range } from "lodash-es";
import type { PairsLabCubeConfiguration } from "@/data/schema/pairs-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { wordsOfLength } from "./pairs-math";
import { LAB_LOOKS } from "./lab-looks";
import { tupleCube as tupleCubeStyles } from "./TupleCubeCard.styles";

interface WordsLadderProps {
  readonly configuration: PairsLabCubeConfiguration;
  readonly alphabet: string[];
  readonly maxLength: number;
  readonly activeKey: string;
  readonly onPick: (length: number, key: string) => void;
}

const WORDS_LADDER = {
  wordsHint: { className: "mt-1 text-xs text-ink-muted" },
  union: { className: "overflow-x-auto text-sm" },
  emptyWord: { className: tupleCubeStyles.word({ empty: true }) },
} as const;

const writePowerName = (index: number) => (index === 1 ? "A" : `A^{${index}}`);

/** A* = {∅} ∪ A ∪ A² ∪ …: one row per word length, up to the chosen power. */
export function WordsLadder({ configuration, alphabet, maxLength, activeKey, onPick }: WordsLadderProps) {
  const unionTex = `A^* = \\{\\emptyset\\} \\cup ${join(
    map(range(1, maxLength + 1), writePowerName),
    " \\cup "
  )} \\cup \\dots`;
  const renderLadderRow = (index: number) => {
    const renderWordButton = (word: string[]) => {
      const key = join(word, "");
      const pickWord = () => onPick(index, key);
      return (
        <button
          key={key}
          type={BUTTON_TYPE}
          onClick={pickWord}
          className={tupleCubeStyles.word({ active: key === activeKey })}
        >
          {key}
        </button>
      );
    };
    const wordButtons = map(wordsOfLength(alphabet, index), renderWordButton);
    return (
      <div key={index} className={tupleCubeStyles.ladderRow()}>
        <span className={tupleCubeStyles.ladderLength()}>
          {configuration.lengthPrefix} {index}
        </span>
        {wordButtons}
      </div>
    );
  };

  const ladderRows = map(range(1, maxLength + 1), renderLadderRow);
  return (
    <div className={tupleCubeStyles.ladder()}>
      <div>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.wordsTitle}</div>
        <RichLine className={WORDS_LADDER.wordsHint.className} text={configuration.wordsHint} />
      </div>
      <FormulaBox className={WORDS_LADDER.union.className} tex={unionTex} />

      <div className={tupleCubeStyles.ladderRow()}>
        <span className={tupleCubeStyles.ladderLength()}>{configuration.lengthPrefix} 0</span>
        <span {...WORDS_LADDER.emptyWord}>{configuration.emptyWordLabel}</span>
      </div>
      {ladderRows}
      <RichLine className={tupleCubeStyles.more()} text={configuration.moreSuffix} />
    </div>
  );
}
