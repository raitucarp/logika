"use client";

import React from "react";
import { size, take } from "lodash-es";
import { P, match } from "ts-pattern";
import type { DiagonalBenchConfiguration, DiagonalNames } from "@/data/schema/diagonal-lab";
import { RichLine } from "./RichLine";
import { firstDifference, type Bit, type Book } from "./diagonal-math";
import { fillSlots } from "./enumeration-math";
import { diagonal } from "./DiagonalLabs.styles";

interface DiagonalBenchReadoutProps {
  readonly configuration: DiagonalBenchConfiguration;
  readonly names: DiagonalNames;
  readonly book: Book;
  readonly tune: Bit[];
  readonly built: number;
  readonly picked: number | null;
  readonly added: number;
  readonly titles: string[];
}

/** Slots shared by every line about beat n of song k against beat n of the tune. */
export function beatSlots(names: DiagonalNames, book: Book, tune: Bit[], songNumber: number, titles: string[] = []) {
  const name = titles[songNumber - 1] ?? "";
  const bit = book[songNumber - 1]?.[songNumber - 1] ?? 0;
  const flipped = tune[songNumber - 1] ?? 0;
  return {
    k: songNumber,
    n: songNumber,
    song: fillSlots(names.songTemplate, { k: songNumber }),
    title: name ? fillSlots(names.titleTemplate, { name }) : "",
    cell: fillSlots(names.cellTemplate, { k: songNumber, n: songNumber }),
    tuneCell: fillSlots(names.tuneCellTemplate, { n: songNumber }),
    bit,
    flip: flipped,
    word: bit === 1 ? names.strikeWord : names.restWord,
    flipWord: flipped === 1 ? names.strikeWord : names.restWord,
  };
}

const DIAGONAL_BENCH_READOUT_DIFFER_STEP = { className: diagonal.step({ tone: "differ" }) } as const;

/** What the bench says: the beat just built, where the tune parts from the chosen song, and the verdict. */
export function DiagonalBenchReadout({
  configuration,
  names,
  book,
  tune,
  built,
  picked,
  added,
  titles,
}: DiagonalBenchReadoutProps) {
  const slotsOf = (songNumber: number) => beatSlots(names, book, tune, songNumber, titles);
  const rows = size(book);
  const isComplete = built === rows;
  const earlier = picked !== null && built >= picked ? firstDifference(take(tune, built), book[picked - 1] ?? []) : 0;
  const beatClassName = diagonal.step({ tone: built === 0 ? "idle" : "beat" });
  const beatText = built === 0 ? configuration.idleStep : fillSlots(configuration.beatStep, slotsOf(built));
  const laterBeatText = fillSlots(configuration.laterBeat, { n: rows + 1 });
  const laterLine =
    isComplete && rows < configuration.beats ? <RichLine className={diagonal.step()} text={laterBeatText} /> : null;
  const earlierLine =
    picked !== null && earlier > 0 && earlier < picked ? (
      <RichLine
        className={diagonal.step()}
        text={fillSlots(configuration.earlierLine, { ...slotsOf(picked), j: earlier })}
      />
    ) : null;
  const whenNothingPicked = () => <RichLine className={diagonal.step()} text={configuration.pickHint} />;
  const whenBuilt = (songNumber: number) => (
    <RichLine className={diagonal.step()} text={fillSlots(configuration.waitLine, slotsOf(songNumber))} />
  );
  const whenSongPicked = (songNumber: number) => (
    <>
      <RichLine
        className={DIAGONAL_BENCH_READOUT_DIFFER_STEP.className}
        text={fillSlots(configuration.differLine, slotsOf(songNumber))}
      />
      {earlierLine}
    </>
  );
  const pickedBody = match(picked)
    .with(null, whenNothingPicked)
    .with(P.number.gt(built), whenBuilt)
    .with(P.number, whenSongPicked)
    .exhaustive();
  const verdictLine = isComplete ? (
    <RichLine className={diagonal.verdict()} text={fillSlots(configuration.verdictLine, { count: rows })} />
  ) : null;
  const addedLine =
    added > 0 ? (
      <RichLine
        className={diagonal.note()}
        text={fillSlots(configuration.addedLine, { count: rows, tune: names.tuneName })}
      />
    ) : null;
  return (
    <div className={diagonal.steps()}>
      <RichLine className={beatClassName} text={beatText} />
      {laterLine}
      {pickedBody}
      {verdictLine}
      {addedLine}
    </div>
  );
}
