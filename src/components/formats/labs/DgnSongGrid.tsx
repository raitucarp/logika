"use client";

import React from "react";
import { map, range, size } from "lodash-es";
import type { DgnNames } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import type { Bit, Book } from "./dgn-math";
import { fillSlots } from "./enm-math";
import { dgn } from "./DiagonalLabs.styles";

interface DgnSongGridProps {
  book: Book;
  beats: number;
  names: DgnNames;
  /** Oma's tune on the defined beats, and how many of them are built. */
  tune: Bit[];
  built: number;
  picked: number | null;
  /** Everyday names of the songs, shown as a tooltip on the row heads. */
  titles: string[];
  onToggle?: (k: number, n: number) => void;
  onPick?: (k: number) => void;
}

const bitTone = (b: Bit) => (b === 1 ? "strike" : "rest");

/**
 * Rio's songbook as an array: song k runs along row k, beat n down column n, both from 1. The diagonal
 * beats s_k(k) wear a gold ring; Oma Tine's row underneath fills in beat by beat with the flipped diagonal.
 */
export function DgnSongGrid({ book, beats, names, tune, built, picked, titles, onToggle, onPick }: DgnSongGridProps) {
  const rows = size(book);
  const cols = { gridTemplateColumns: `minmax(2.75rem, auto) repeat(${beats}, minmax(2rem, 1fr))` };
  const pickedDone = picked !== null && built >= picked;
  return (
    <div className={dgn.book()}>
      <div className={dgn.axisCaption()}>
        <RichMathText text={names.songsCaption} /> · <RichMathText text={names.beatsCaption} />
      </div>
      <div className={dgn.grid()} style={cols}>
        <span />
        {map(range(1, beats + 1), (n) => (
          <span key={`h${n}`} className={dgn.head({ lit: picked === n })}>{n}</span>
        ))}
        {map(book, (row, i) => {
          const k = i + 1;
          return (
            <React.Fragment key={`r${k}`}>
              <button type="button" title={titles[i] || undefined} disabled={!onPick} onClick={() => onPick?.(k)} className={dgn.head({ lit: picked === k, clickable: Boolean(onPick) })}>
                <RichMathText text={fillSlots(names.songTemplate, { k })} />
              </button>
              {map(row, (b, j) => {
                const n = j + 1;
                const mark = n === k ? (pickedDone && picked === k ? "clash" : "diagonal") : "none";
                return (
                  <button key={`${k}-${n}`} type="button" disabled={!onToggle} onClick={() => onToggle?.(k, n)} className={dgn.beat({ bit: bitTone(b), mark, clickable: Boolean(onToggle) })}>
                    {b}
                  </button>
                );
              })}
            </React.Fragment>
          );
        })}
      </div>
      <div className={dgn.tuneRow()}>
        <div className={dgn.grid()} style={cols}>
          <span className={dgn.tuneHead()}><RichMathText text={names.tuneName} /></span>
          {map(range(1, beats + 1), (n) => {
            const ready = n <= built;
            const b = tune[n - 1];
            const bit = ready && b !== undefined ? bitTone(b) : "unknown";
            const mark = ready ? (pickedDone && picked === n ? "clash" : "tune") : "none";
            return (
              <span key={`t${n}`} className={dgn.beat({ bit, mark })}>
                {ready ? b : n > rows ? names.unknownMark : ""}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
