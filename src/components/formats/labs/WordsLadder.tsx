"use client";

import React from "react";
import { join, map, range } from "lodash-es";
import type { PairsLabCubeConfig } from "@/data/schema/pairs-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { wordsOfLength } from "./pairs-math";
import { LAB_LOOKS } from "./lab-looks";
import { tupleCube as s } from "./TupleCubeCard.styles";

interface WordsLadderProps {
  readonly config: PairsLabCubeConfig;
  readonly alphabet: string[];
  readonly maxLength: number;
  readonly activeKey: string;
  readonly onPick: (length: number, key: string) => void;
}

const WORDS_LADDER = {
  wordsHint: { className: "mt-1 text-xs text-ink-muted" },
  union: { className: "overflow-x-auto text-sm" },
  emptyWord: { className: s.word({ empty: true }) },
} as const;

/** A* = {∅} ∪ A ∪ A² ∪ …: one row per word length, up to the chosen power. */
export function WordsLadder({ config, alphabet, maxLength, activeKey, onPick }: WordsLadderProps) {
  const unionTex = `A^* = \\{\\emptyset\\} \\cup ${join(
    map(range(1, maxLength + 1), (k) => (k === 1 ? "A" : `A^{${k}}`)),
    " \\cup ",
  )} \\cup \\dots`;

  const ladderRows = map(range(1, maxLength + 1), (k) => {
    const wordButtons = map(wordsOfLength(alphabet, k), (w) => {
      const key = join(w, "");
      const pickWord = () => onPick(k, key);
      return (
        <button key={key} type={BUTTON_TYPE} onClick={pickWord} className={s.word({ active: key === activeKey })}>
          {key}
        </button>
      );
    });
    return (
      <div key={k} className={s.ladderRow()}>
        <span className={s.ladderLength()}>
          {config.lengthPrefix} {k}
        </span>
        {wordButtons}
      </div>
    );
  });
  return (
    <div className={s.ladder()}>
      <div>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.wordsTitle}</div>
        <RichLine className={WORDS_LADDER.wordsHint.className} text={config.wordsHint} />
      </div>
      <FormulaBox className={WORDS_LADDER.union.className} tex={unionTex} />

      <div className={s.ladderRow()}>
        <span className={s.ladderLength()}>{config.lengthPrefix} 0</span>
        <span {...WORDS_LADDER.emptyWord}>{config.emptyWordLabel}</span>
      </div>
      {ladderRows}
      <RichLine className={s.more()} text={config.moreSuffix} />
    </div>
  );
}
