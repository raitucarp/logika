"use client";

import React from "react";
import { size, take } from "lodash-es";
import type { DgnBenchConfig, DgnNames } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { firstDiff, type Bit, type Book } from "./dgn-math";
import { fillSlots } from "./enm-math";
import { dgn } from "./DiagonalLabs.styles";

interface DgnBenchReadoutProps {
  config: DgnBenchConfig;
  names: DgnNames;
  book: Book;
  tune: Bit[];
  built: number;
  picked: number | null;
  added: number;
  titles: string[];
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
  const complete = built === rows;
  const earlier = picked !== null && built >= picked ? firstDiff(take(tune, built), book[picked - 1] ?? []) : 0;
  return (
    <div className={dgn.steps()}>
      <p className={dgn.step({ tone: built === 0 ? "idle" : "beat" })}>
        <RichMathText text={built === 0 ? config.idleStep : fillSlots(config.beatStep, slotsOf(built))} />
      </p>
      {complete && rows < config.beats && (
        <p className={dgn.step()}><RichMathText text={fillSlots(config.laterBeat, { n: rows + 1 })} /></p>
      )}
      {picked === null ? (
        <p className={dgn.step()}><RichMathText text={config.pickHint} /></p>
      ) : built < picked ? (
        <p className={dgn.step()}><RichMathText text={fillSlots(config.waitLine, slotsOf(picked))} /></p>
      ) : (
        <>
          <p className={dgn.step({ tone: "differ" })}><RichMathText text={fillSlots(config.differLine, slotsOf(picked))} /></p>
          {earlier > 0 && earlier < picked && (
            <p className={dgn.step()}>
              <RichMathText text={fillSlots(config.earlierLine, { ...slotsOf(picked), j: earlier })} />
            </p>
          )}
        </>
      )}
      {complete && <p className={dgn.verdict()}><RichMathText text={fillSlots(config.verdictLine, { count: rows })} /></p>}
      {added > 0 && (
        <p className={dgn.note()}><RichMathText text={fillSlots(config.addedLine, { count: rows, tune: names.tuneName })} /></p>
      )}
    </div>
  );
}
