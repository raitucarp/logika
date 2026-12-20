"use client";

import React from "react";
import { constant, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type {
  PartialFunctionBookConfiguration,
  PartialFunctionNames,
  PartialFunctionReply,
  PartialFunctionSignal,
  PartialFunctionTableCopy,
} from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PartialFunctionArrowDiagram } from "./PartialFunctionArrowDiagram";
import {
  entriesTex,
  rangeOf,
  setTex,
  valueOf,
  type Entry,
  type SignalRow,
  type BookReading,
} from "./partial-function-book-math";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { partialFunction } from "./PartialLabs.styles";

/** KaTeX of one signal's state: `f(s) = h` with ↓, `f(p)↑`, or the clash `s` with two replies. */
const rowTex = (mapping: string, { status, x, replies }: SignalRow, entries: Entry[]) => {
  const whenDefined = () => `${mapping}(${x}) \\downarrow, \\;\\; ${mapping}(${x}) = ${valueOf(entries, x)}`;
  const otherwiseClashing = () => `${mapping}(${x}) = \\,?\\; (${join(replies, ", ")})`;
  return match(status)
    .with("defined", whenDefined)
    .with("undefined", constant(`${mapping}(${x}) \\uparrow`))
    .otherwise(otherwiseClashing);
};

interface BookViewsProps {
  readonly reading: BookReading;
  readonly names: PartialFunctionNames;
  readonly entries: Entry[];
  readonly configuration: PartialFunctionBookConfiguration;
  readonly replyIds: string[];
  readonly copy: PartialFunctionTableCopy;
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionReply[];
}

/** The book as arrows and as a list. */
export function BookViews({
  reading,
  names,
  entries,
  configuration,
  replyIds,
  copy,
  signals,
  replies,
}: BookViewsProps) {
  const { functionLetter, arrow, domain: first, codomain: second } = names;
  const range = rangeOf(replyIds, entries);
  const litReplies = reading.isPartial ? range : [];
  const entriesLine = `${reading.isPartial ? names.graph : names.relation} = ${entriesTex(entries)}`;
  const signatureTex = `${functionLetter} \\colon ${first} ${arrow} ${second}`;
  const typeLine = reading.isPartial ? <MathTex tex={signatureTex} /> : null;
  const domainAndRangeTex = `\\operatorname{dom} ${functionLetter} = ${setTex(reading.domain)}, \\quad \\operatorname{ran} ${functionLetter} = ${setTex(range)}`;
  const domainLine = reading.isPartial ? <MathTex tex={domainAndRangeTex} /> : null;
  const renderValueLine = (row: SignalRow) => <MathTex key={row.x} tex={rowTex(functionLetter, row, entries)} />;
  const valueLines = map(reading.rows, renderValueLine);
  const domainNoteText = isEmpty(reading.domain) ? configuration.emptyNote : configuration.domainNote;
  const domainNote = reading.isPartial ? <RichLine className={partialFunction.note()} text={domainNoteText} /> : null;
  return (
    <div className={partialFunction.pair()}>
      <div className={partialFunction.frame()}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={copy.arrowLabel} />
        </span>
        <PartialFunctionArrowDiagram
          signals={signals}
          replies={replies}
          entries={entries}
          reading={reading}
          domainName={first}
          codomainName={second}
          definedMark={copy.definedMark}
          undefinedMark={copy.undefinedMark}
          litY={litReplies}
        />
      </div>
      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.listingLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={partialFunction.listing()}>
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
