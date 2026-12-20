"use client";

import React from "react";
import { size, take } from "lodash-es";
import { P, match } from "ts-pattern";
import type { DgnBenchConfig, DgnNames } from "@/data/schema/diagonal-lab";
import { RichLine } from "./RichLine";
import { firstDiff, type Bit, type Book } from "./dgn-math";
import { fillSlots } from "./enm-math";
import { dgn } from "./DiagonalLabs.styles";

interface DgnBenchReadoutProps {
  readonly config: DgnBenchConfig;
  readonly names: DgnNames;
  readonly book: Book;
  readonly tune: Bit[];
  readonly built: number;
  readonly picked: number | null;
  readonly added: number;
  readonly titles: string[];
}

/** Slots shared by every line about beat n of song k against beat n of the tune. */
export function beatSlots(names: DgnNames, book: Book, tune: Bit[], k: number, titles: string[] = []) {
  const name = titles[k - 1] ?? "";
  const bit = book[k - 1]?.[k - 1] ?? 0;
  const flipped = tune[k - 1] ?? 0;
  return {
    k,
    n: k,
    song: fillSlots(names.songTemplate, { k }),
    title: name ? fillSlots(names.titleTemplate, { name }) : "",
    cell: fillSlots(names.cellTemplate, { k, n: k }),
    tuneCell: fillSlots(names.tuneCellTemplate, { n: k }),
    bit,
    flip: flipped,
    word: bit === 1 ? names.strikeWord : names.restWord,
    flipWord: flipped === 1 ? names.strikeWord : names.restWord,
  };
}

const DGN_BENCH_READOUT_DIFFER_STEP = { className: dgn.step({ tone: "differ" }) } as const;

/** What the bench says: the beat just built, where the tune parts from the chosen song, and the verdict. */
export function DgnBenchReadout({ config, names, book, tune, built, picked, added, titles }: DgnBenchReadoutProps) {
  const slotsOf = (k: number) => beatSlots(names, book, tune, k, titles);
  const rows = size(book);
  const isComplete = built === rows;
  const earlier = picked !== null && built >= picked ? firstDiff(take(tune, built), book[picked - 1] ?? []) : 0;
  const beatClassName = dgn.step({ tone: built === 0 ? "idle" : "beat" });
  const beatText = built === 0 ? config.idleStep : fillSlots(config.beatStep, slotsOf(built));
  const laterBeatText = fillSlots(config.laterBeat, { n: rows + 1 });
  const laterLine = isComplete && rows < config.beats ? <RichLine className={dgn.step()} text={laterBeatText} /> : null;
  const earlierLine =
    picked !== null && earlier > 0 && earlier < picked ? (
      <RichLine className={dgn.step()} text={fillSlots(config.earlierLine, { ...slotsOf(picked), j: earlier })} />
    ) : null;
  const pickedBody = match(picked)
    .with(null, () => <RichLine className={dgn.step()} text={config.pickHint} />)
    .with(P.number.gt(built), (k) => <RichLine className={dgn.step()} text={fillSlots(config.waitLine, slotsOf(k))} />)
    .with(P.number, (k) => (
      <>
        <RichLine className={DGN_BENCH_READOUT_DIFFER_STEP.className} text={fillSlots(config.differLine, slotsOf(k))} />
        {earlierLine}
      </>
    ))
    .exhaustive();
  const verdictLine = isComplete ? <RichLine className={dgn.verdict()} text={fillSlots(config.verdictLine, { count: rows })} /> : null;
  const addedLine =
    added > 0 ? <RichLine className={dgn.note()} text={fillSlots(config.addedLine, { count: rows, tune: names.tuneName })} /> : null;
  return (
    <div className={dgn.steps()}>
      <RichLine className={beatClassName} text={beatText} />
      {laterLine}
      {pickedBody}
      {verdictLine}
      {addedLine}
    </div>
  );
}
