"use client";

import React from "react";
import { size, take } from "lodash-es";
import { P, match } from "ts-pattern";
import type { DgnBenchConfig, DgnNames } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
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

/** What the bench says: the beat just built, where the tune parts from the chosen song, and the verdict. */
export function DgnBenchReadout({ config, names, book, tune, built, picked, added, titles }: DgnBenchReadoutProps) {
  const slotsOf = (k: number) => beatSlots(names, book, tune, k, titles);
  const rows = size(book);
  const isComplete = built === rows;
  const earlier = picked !== null && built >= picked ? firstDiff(take(tune, built), book[picked - 1] ?? []) : 0;
  const beatClassName = dgn.step({ tone: built === 0 ? "idle" : "beat" });
  const beatText = built === 0 ? config.idleStep : fillSlots(config.beatStep, slotsOf(built));
  const laterLine = isComplete && rows < config.beats ? <p className={dgn.step()}><RichMathText text={fillSlots(config.laterBeat, { n: rows + 1 })} /></p> : null;
  const earlierLine = picked !== null && earlier > 0 && earlier < picked ? (
    <p className={dgn.step()}>
      <RichMathText text={fillSlots(config.earlierLine, { ...slotsOf(picked), j: earlier })} />
    </p>
  ) : null;
  const pickedBody = match(picked)
    .with(null, () => <p className={dgn.step()}><RichMathText text={config.pickHint} /></p>)
    .with(P.number.gt(built), (k) => <p className={dgn.step()}><RichMathText text={fillSlots(config.waitLine, slotsOf(k))} /></p>)
    .with(P.number, (k) => (
      <>
        <p className={dgn.step({ tone: "differ" })}><RichMathText text={fillSlots(config.differLine, slotsOf(k))} /></p>
        {earlierLine}
      </>
    ))
    .exhaustive();
  const verdictLine = isComplete ? <p className={dgn.verdict()}><RichMathText text={fillSlots(config.verdictLine, { count: rows })} /></p> : null;
  const addedLine = added > 0 ? <p className={dgn.note()}><RichMathText text={fillSlots(config.addedLine, { count: rows, tune: names.tuneName })} /></p> : null;
  return (
    <div className={dgn.steps()}>
      <p className={beatClassName}>
        <RichMathText text={beatText} />
      </p>
      {laterLine}
      {pickedBody}
      {verdictLine}
      {addedLine}
    </div>
  );
}
