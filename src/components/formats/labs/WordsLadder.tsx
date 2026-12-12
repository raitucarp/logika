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
  config: PairsLabCubeConfig;
  alphabet: string[];
  maxLength: number;
  activeKey: string;
  onPick: (length: number, key: string) => void;
}

/** A* = {∅} ∪ A ∪ A² ∪ …: one row per word length, up to the chosen power. */
export function WordsLadder({ config, alphabet, maxLength, activeKey, onPick }: WordsLadderProps) {
  const unionTex = `A^* = \\{\\emptyset\\} \\cup ${join(
    map(range(1, maxLength + 1), (k) => (k === 1 ? "A" : `A^{${k}}`)),
    " \\cup "
  )} \\cup \\dots`;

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
      {map(range(1, maxLength + 1), (k) => (
        <div key={k} className={s.ladderRow()}>
          <span className={s.ladderLength()}>{config.lengthPrefix} {k}</span>
          {map(wordsOfLength(alphabet, k), (w) => {
            const key = join(w, "");
            return (
              <button
                key={key}
                type="button"
                onClick={() => onPick(k, key)}
                className={s.word({ active: key === activeKey })}
              >
                {key}
              </button>
            );
          })}
        </div>
      ))}
      <p className={s.more()}>
        <RichMathText text={config.moreSuffix} />
      </p>
    </div>
  );
}
