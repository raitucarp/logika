"use client";

import React from "react";
import { map, range } from "lodash-es";
import type { PaiDrawer, PaiNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { pai } from "./PairingLabs.styles";

export type PaiTone = "idle" | "aisle" | "counted" | "current" | "target" | "head" | "clash" | "focus";

interface PaiDrawerGridProps {
  rows: number;
  cols: number;
  names: PaiNames;
  toneOf: (p: PaiDrawer) => PaiTone;
  /** The number painted on a drawer, or null for a blank front. */
  labelOf: (p: PaiDrawer) => string | null;
  onPick?: (p: PaiDrawer) => void;
  /** Row / column heads to light up (e.g. those of the chosen drawer). */
  lit?: Partial<PaiDrawer>;
}

/**
 * The wall cabinet of Engkong Liong's shop as a grid: row n runs down from 0 at the top, column m runs
 * right from 0 at the left, so drawer ⟨n, m⟩ sits in row n and column m, as in Cantor's array.
 */
export function PaiDrawerGrid({ rows, cols, names, toneOf, labelOf, onPick, lit = {} }: PaiDrawerGridProps) {
  return (
    <div className={pai.cabinet()}>
      <div className={pai.axisCaption()}>
        <RichMathText text={names.rowsCaption} /> ↓ · <RichMathText text={names.colsCaption} /> →
      </div>
      <div className={pai.grid()} style={{ gridTemplateColumns: `2rem repeat(${cols}, minmax(max-content, 1fr))` }}>
        <span />
        {map(range(cols), (m) => (
          <span key={`c${m}`} className={pai.head({ lit: lit.m === m })}>{m}</span>
        ))}
        {map(range(rows), (n) => (
          <React.Fragment key={`r${n}`}>
            <span className={pai.head({ lit: lit.n === n })}>{n}</span>
            {map(range(cols), (m) => {
              const p = { n, m };
              const label = labelOf(p);
              return (
                <button
                  key={`${n}-${m}`}
                  type="button"
                  title={`⟨${n}, ${m}⟩`}
                  disabled={!onPick}
                  onClick={() => onPick?.(p)}
                  className={pai.drawer({ tone: toneOf(p), clickable: Boolean(onPick) })}
                >
                  <span>{label ?? " "}</span>
                  <span className={pai.pull()} />
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
