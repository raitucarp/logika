"use client";

import React from "react";
import { join, map, range } from "lodash-es";
import type { PairsLabCubeConfig } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { wordsOfLength } from "./pairs-math";
import { lab } from "./lab.styles";
import { tupleCube as s } from "./TupleCubeCard.styles";

interface WordsLadderProps {
  readonly config: PairsLabCubeConfig;
  readonly alphabet: string[];
  readonly maxLength: number;
  readonly activeKey: string;
  readonly onPick: (length: number, key: string) => void;
}

/** A* = {∅} ∪ A ∪ A² ∪ …: one row per word length, up to the chosen power. */
export function WordsLadder({ config, alphabet, maxLength, activeKey, onPick }: WordsLadderProps) {
  const unionTex = `A^* = \\{\\emptyset\\} \\cup ${join(
    map(range(1, maxLength + 1), (k) => (k === 1 ? "A" : `A^{${k}}`)),
    " \\cup "
  )} \\cup \\dots`;

  const ladderRows = map(range(1, maxLength + 1), (k) => {
    const wordButtons = map(wordsOfLength(alphabet, k), (w) => {
      const key = join(w, "");
      const pickWord = () => onPick(k, key);
      return (
        <button
          key={key}
          type="button"
          onClick={pickWord}
          className={s.word({ active: key === activeKey })}
        >
          {key}
        </button>
      );
    });
    return (
      <div key={k} className={s.ladderRow()}>
        <span className={s.ladderLength()}>{config.lengthPrefix} {k}</span>
        {wordButtons}
      </div>
    );
  });
  return (
    <div className={s.ladder()}>
      <div>
        <div className={lab.label({ size: "xs", caps: true })}>{config.wordsTitle}</div>
        <p className="mt-1 text-xs text-ink-muted">
          <RichMathText text={config.wordsHint} />
        </p>
      </div>
      <div className="overflow-x-auto text-sm"><MathTex tex={unionTex} /></div>

      <div className={s.ladderRow()}>
        <span className={s.ladderLength()}>{config.lengthPrefix} 0</span>
        <span className={s.word({ empty: true })}>{config.emptyWordLabel}</span>
      </div>
      {ladderRows}
      <p className={s.more()}>
        <RichMathText text={config.moreSuffix} />
      </p>
    </div>
  );
}
