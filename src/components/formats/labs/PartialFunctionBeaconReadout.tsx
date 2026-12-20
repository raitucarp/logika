"use client";

import React from "react";
import { constant, find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type {
  PartialFunctionBeaconConfiguration,
  PartialFunctionNames,
  PartialFunctionReply,
  PartialFunctionSignal,
} from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { entriesTex, fillSlots, repliesOf, type BookReading, type Entry } from "./partial-function-book-math";
import { toneOfExchange } from "./partial-function-beacon-math";
import { toneOf } from "./PartialFunctionBookChecks";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { partialFunction } from "./PartialLabs.styles";

interface PartialFunctionBeaconReadoutProps {
  readonly configuration: PartialFunctionBeaconConfiguration;
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionReply[];
  readonly names: PartialFunctionNames;
  readonly relation: Entry[];
  readonly reading: BookReading;
  readonly asked: string[];
  readonly lit: Entry[];
}

/** What every boat got back, the lit pairs so far, and what the proposition says about this book. */
export function PartialFunctionBeaconReadout({
  configuration,
  signals,
  replies,
  names,
  relation,
  reading,
  asked,
  lit,
}: PartialFunctionBeaconReadoutProps) {
  const replyIds = map(replies, "id");
  const replyOf = (y: string) => find(replies, { id: y });
  const lineOf = ({ id, name }: PartialFunctionSignal) => {
    const replies = repliesOf(replyIds, relation, id);
    const tone = toneOfExchange(relation, asked, id);
    const slots = {
      x: id,
      name,
      y: replies[0] ?? "",
      reply: replyOf(replies[0] ?? "")?.name ?? "",
      ys: join(replies, ", "),
    };
    const template = match(tone)
      .with("idle", constant(configuration.waitingTemplate))
      .with("answered", constant(configuration.answeredTemplate))
      .with("dark", constant(configuration.darkTemplate))
      .otherwise(constant(configuration.flickerTemplate));
    return { tone, text: fillSlots(template, slots) };
  };
  const verdict = match(reading)
    .with({ isPartial: false }, constant(configuration.clashVerdict))
    .with({ isTotal: true }, constant(configuration.serialVerdict))
    .otherwise(constant(configuration.uniqueVerdict));
  const isDone = asked.length === signals.length;
  const renderSignalLine = (signal: PartialFunctionSignal) => {
    const line = lineOf(signal);
    const swatchStyle: React.CSSProperties = { backgroundColor: signal.color };
    return (
      <li key={signal.id} className={partialFunction.chip({ tone: line.tone })}>
        <span className={partialFunction.swatch()} style={swatchStyle} />
        <RichMathText text={line.text} />
      </li>
    );
  };

  const signalLines = map(signals, renderSignalLine);
  const litTex = `${entriesTex(lit)} ${isDone ? "=" : "\\subseteq"} ${names.relation}`;
  const doneNote =
    isDone && reading.isPartial ? <RichLine className={partialFunction.note()} text={configuration.doneNote} /> : null;
  const relationTex = `${names.relation} = ${entriesTex(relation)}`;
  return (
    <LabelledRow
      className={LAB_STACKS.wide}
      label={configuration.signalsLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <ul className={partialFunction.chipList()}>{signalLines}</ul>
      <LabelledRow
        className={LAB_STACKS.close}
        label={configuration.litLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={partialFunction.listing()}>
          <MathTex tex={relationTex} />
          <MathTex tex={litTex} />
        </div>
      </LabelledRow>
      <RichLine className={partialFunction.verdict({ tone: toneOf(reading) })} text={verdict} />
      {doneNote}
    </LabelledRow>
  );
}
