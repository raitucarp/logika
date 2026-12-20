"use client";

import React from "react";
import { isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlBookConfig, PtlNames, PtlReply, PtlSignal, PtlTableCopy } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PtlArrowDiagram } from "./PtlArrowDiagram";
import { entriesTex, rangeOf, setTex, valueOf, type Entry, type SignalRow, type BookReading } from "./ptl-book-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { ptl } from "./PartialLabs.styles";

/** KaTeX of one signal's state: `f(s) = h` with ↓, `f(p)↑`, or the clash `s` with two replies. */
const rowTex = (fn: string, { status, x, ys }: SignalRow, entries: Entry[]) =>
  match(status)
    .with("defined", () => `${fn}(${x}) \\downarrow, \\;\\; ${fn}(${x}) = ${valueOf(entries, x)}`)
    .with("undefined", () => `${fn}(${x}) \\uparrow`)
    .otherwise(() => `${fn}(${x}) = \\,?\\; (${join(ys, ", ")})`);

interface BookViewsProps {
  readonly reading: BookReading;
  readonly names: PtlNames;
  readonly entries: Entry[];
  readonly config: PtlBookConfig;
  readonly replyIds: string[];
  readonly copy: PtlTableCopy;
  readonly signals: PtlSignal[];
  readonly replies: PtlReply[];
}

/** The book as arrows and as a list. */
export function BookViews({ reading, names, entries, config, replyIds, copy, signals, replies }: BookViewsProps) {
  const { fn, arrow, domain: a, codomain: b } = names;
  const range = rangeOf(replyIds, entries);
  const litReplies = reading.isPartial ? range : [];
  const entriesLine = `${reading.isPartial ? names.graph : names.relation} = ${entriesTex(entries)}`;
  const signatureTex = `${fn} \\colon ${a} ${arrow} ${b}`;
  const typeLine = reading.isPartial ? <MathTex tex={signatureTex} /> : null;
  const domainAndRangeTex = `\\operatorname{dom} ${fn} = ${setTex(reading.dom)}, \\quad \\operatorname{ran} ${fn} = ${setTex(range)}`;
  const domainLine = reading.isPartial ? <MathTex tex={domainAndRangeTex} /> : null;
  const valueLines = map(reading.rows, (row) => <MathTex key={row.x} tex={rowTex(fn, row, entries)} />);
  const domainNoteText = isEmpty(reading.dom) ? config.emptyNote : config.domNote;
  const domainNote = reading.isPartial ? <RichLine className={ptl.note()} text={domainNoteText} /> : null;
  return (
    <div className={ptl.pair()}>
      <div className={ptl.frame()}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={copy.arrowLabel} />
        </span>
        <PtlArrowDiagram
          signals={signals}
          replies={replies}
          entries={entries}
          reading={reading}
          domainName={a}
          codomainName={b}
          definedMark={copy.definedMark}
          undefinedMark={copy.undefinedMark}
          litY={litReplies}
        />
      </div>
      <LabelledRow className={LAB_STACKS.regular} label={config.listingLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={ptl.listing()}>
          <MathTex tex={entriesLine} />
          {typeLine}
          {domainLine}
          {valueLines}
        </div>
        {domainNote}
      </LabelledRow>
    </div>
  );
}
