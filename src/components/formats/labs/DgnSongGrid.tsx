"use client";

import React from "react";
import { map, range, size } from "lodash-es";
import { match } from "ts-pattern";
import type { DgnNames } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import type { Bit, Book } from "./dgn-math";
import { fillSlots } from "./enm-math";
import { dgn } from "./DiagonalLabs.styles";

interface DgnSongGridProps {
  readonly book: Book;
  readonly beats: number;
  readonly names: DgnNames;
  /** Oma's tune on the defined beats, and how many of them are built. */
  readonly tune: Bit[];
  readonly built: number;
  readonly picked: number | null;
  /** Everyday names of the songs, shown as a tooltip on the row heads. */
  readonly titles: string[];
  readonly onToggle?: (k: number, n: number) => void;
  readonly onPick?: (k: number) => void;
}

const bitTone = (b: Bit) => (b === 1 ? "strike" : "rest");

interface TuneRowProps {
  readonly beats: number;
  readonly built: number;
  readonly tune: Bit[];
  readonly isPickedDone: boolean;
  readonly picked: number | null;
  readonly names: DgnNames;
  readonly book: Book;
  readonly cols: { gridTemplateColumns: string };
}

/** The new tune, different from every song at one beat. */
function TuneRow({ beats, built, tune, isPickedDone, picked, names, book, cols }: TuneRowProps) {
  const rows = size(book);
  const tuneCells = map(range(1, beats + 1), (n) => {
    const isReady = n <= built;
    const b = tune[n - 1];
    const bit = isReady && b !== undefined ? bitTone(b) : "unknown";
    const mark = match({ isReady, isClash: isPickedDone && picked === n })
      .with({ isReady: false }, () => "none" as const)
      .with({ isClash: true }, () => "clash" as const)
      .otherwise(() => "tune" as const);
    const tuneText = match({ isReady, isPastLastSong: n > rows })
      .with({ isReady: true }, () => b)
      .with({ isPastLastSong: true }, () => names.unknownMark)
      .otherwise(() => "");
    const tuneKey = `t${n}`;
    return (
      <span key={tuneKey} className={dgn.beat({ bit, mark })}>
        {tuneText}
      </span>
    );
  });
  return (
    <div className={dgn.tuneRow()}>
      <div className={dgn.grid()} style={cols}>
        <span className={dgn.tuneHead()}>
          <RichMathText text={names.tuneName} />
        </span>
        {tuneCells}
      </div>
    </div>
  );
}

/**
 * Rio's songbook as an array: song k runs along row k, beat n down column n, both from 1. The diagonal
 * beats s_k(k) wear a gold ring; Oma Tine's row underneath fills in beat by beat with the flipped diagonal.
 */
export function DgnSongGrid({ book, beats, names, tune, built, picked, titles, onToggle, onPick }: DgnSongGridProps) {
  const cols = { gridTemplateColumns: `minmax(2.75rem, auto) repeat(${beats}, minmax(2rem, 1fr))` };
  const isPickedDone = picked !== null && built >= picked;
  const beatHeads = map(range(1, beats + 1), (n) => {
    const headKey = `h${n}`;
    return (
      <span key={headKey} className={dgn.head({ lit: picked === n })}>
        {n}
      </span>
    );
  });
  const songRows = map(book, (row, i) => {
    const k = i + 1;
    const songTitle = titles[i] || undefined;
    const pickSong = () => onPick?.(k);
    const songCells = map(row, (b, j) => {
      const n = j + 1;
      const mark = match({ isOnDiagonal: n === k, isClash: isPickedDone && picked === k })
        .with({ isOnDiagonal: false }, () => "none" as const)
        .with({ isClash: true }, () => "clash" as const)
        .otherwise(() => "diagonal" as const);
      const toggleBeat = () => onToggle?.(k, n);
      const beatKey = `${k}-${n}`;
      return (
        <button
          key={beatKey}
          type={BUTTON_TYPE}
          disabled={!onToggle}
          onClick={toggleBeat}
          className={dgn.beat({ bit: bitTone(b), mark, clickable: Boolean(onToggle) })}
        >
          {b}
        </button>
      );
    });
    const rowKey = `r${k}`;
    return (
      <React.Fragment key={rowKey}>
        <button
          type={BUTTON_TYPE}
          title={songTitle}
          disabled={!onPick}
          onClick={pickSong}
          className={dgn.head({ lit: picked === k, clickable: Boolean(onPick) })}
        >
          <RichMathText text={fillSlots(names.songTemplate, { k })} />
        </button>
        {songCells}
      </React.Fragment>
    );
  });

  return (
    <div className={dgn.book()}>
      <div className={dgn.axisCaption()}>
        <RichMathText text={names.songsCaption} /> · <RichMathText text={names.beatsCaption} />
      </div>
      <div className={dgn.grid()} style={cols}>
        <span />
        {beatHeads}
        {songRows}
      </div>
      <TuneRow beats={beats} built={built} tune={tune} isPickedDone={isPickedDone} picked={picked} names={names} book={book} cols={cols} />
    </div>
  );
}
