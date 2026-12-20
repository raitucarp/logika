"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagonalNames } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import type { Bit, Book } from "./diagonal-math";
import { fillSlots } from "./enumeration-math";
import { diagonal } from "./DiagonalLabs.styles";
import { bitTone, TuneRow, whenClash, whenNotReady } from "./diagonal-song-grid-parts";

interface DiagonalSongGridProps {
  readonly book: Book;
  readonly beats: number;
  readonly names: DiagonalNames;
  /** Oma's tune on the defined beats, and how many of them are built. */
  readonly tune: Bit[];
  readonly built: number;
  readonly picked: number | null;
  /** Everyday names of the songs, shown as a tooltip on the row heads. */
  readonly titles: string[];
  readonly onToggle?: (songNumber: number, beatNumber: number) => void;
  readonly onPick?: (songNumber: number) => void;
}

const otherwiseDiagonal = () => "diagonal" as const;

/**
 * Rio's songbook as an array: song k runs along row k, beat n down column n, both from 1. The diagonal
 * beats s_k(k) wear a gold ring; Oma Tine's row underneath fills in beat by beat with the flipped diagonal.
 */
export function DiagonalSongGrid({
  book,
  beats,
  names,
  tune,
  built,
  picked,
  titles,
  onToggle,
  onPick,
}: DiagonalSongGridProps) {
  const columns = { gridTemplateColumns: `minmax(2.75rem, auto) repeat(${beats}, minmax(2rem, 1fr))` };
  const isPickedDone = picked !== null && built >= picked;
  const renderBeatHead = (beat: number) => {
    const headKey = `h${beat}`;
    return (
      <span key={headKey} className={diagonal.head({ lit: picked === beat })}>
        {beat}
      </span>
    );
  };
  const beatHeads = map(range(1, beats + 1), renderBeatHead);
  const renderSongRow = (row: Bit[], index: number) => {
    const songNumber = index + 1;
    const songTitle = titles[index] || undefined;
    const pickSong = () => onPick?.(songNumber);
    const renderSongCell = (bit: Bit, index: number) => {
      const beatNumber = index + 1;
      const mark = match({ isOnDiagonal: beatNumber === songNumber, isClash: isPickedDone && picked === songNumber })
        .with({ isOnDiagonal: false }, whenNotReady)
        .with({ isClash: true }, whenClash)
        .otherwise(otherwiseDiagonal);
      const toggleBeat = () => onToggle?.(songNumber, beatNumber);
      const beatKey = `${songNumber}-${beatNumber}`;
      return (
        <button
          key={beatKey}
          type={BUTTON_TYPE}
          disabled={!onToggle}
          onClick={toggleBeat}
          className={diagonal.beat({ bit: bitTone(bit), mark, clickable: Boolean(onToggle) })}
        >
          {bit}
        </button>
      );
    };
    const songCells = map(row, renderSongCell);
    const rowKey = `r${songNumber}`;
    return (
      <React.Fragment key={rowKey}>
        <button
          type={BUTTON_TYPE}
          title={songTitle}
          disabled={!onPick}
          onClick={pickSong}
          className={diagonal.head({ lit: picked === songNumber, clickable: Boolean(onPick) })}
        >
          <RichMathText text={fillSlots(names.songTemplate, { k: songNumber })} />
        </button>
        {songCells}
      </React.Fragment>
    );
  };
  const songRows = map(book, renderSongRow);

  return (
    <div className={diagonal.book()}>
      <div className={diagonal.axisCaption()}>
        <RichMathText text={names.songsCaption} /> · <RichMathText text={names.beatsCaption} />
      </div>
      <div className={diagonal.grid()} style={columns}>
        <span />
        {beatHeads}
        {songRows}
      </div>
      <TuneRow
        beats={beats}
        built={built}
        tune={tune}
        isPickedDone={isPickedDone}
        picked={picked}
        names={names}
        book={book}
        columnStyle={columns}
      />
    </div>
  );
}
