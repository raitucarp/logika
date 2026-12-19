"use client";

import React from "react";
import { find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlBeaconConfig, PtlNames, PtlReply, PtlSignal } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { entriesTex, fillSlots, repliesOf, type BookReading, type Entry } from "./ptl-book-math";
import { toneOfExchange } from "./ptl-beacon-math";
import { toneOf } from "./PtlBookChecks";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

interface PtlBeaconReadoutProps {
  readonly config: PtlBeaconConfig;
  readonly signals: PtlSignal[];
  readonly replies: PtlReply[];
  readonly names: PtlNames;
  readonly relation: Entry[];
  readonly reading: BookReading;
  readonly asked: string[];
  readonly lit: Entry[];
}

/** What every boat got back, the lit pairs so far, and what the proposition says about this book. */
export function PtlBeaconReadout({ config, signals, replies, names, relation, reading, asked, lit }: PtlBeaconReadoutProps) {
  const replyIds = map(replies, "id");
  const replyOf = (y: string) => find(replies, { id: y });
  const lineOf = ({ id, name }: PtlSignal) => {
    const ys = repliesOf(replyIds, relation, id);
    const tone = toneOfExchange(relation, asked, id);
    const slots = { x: id, name, y: ys[0] ?? "", reply: replyOf(ys[0] ?? "")?.name ?? "", ys: join(ys, ", ") };
    const template = match(tone)
      .with("idle", () => config.waitingTemplate)
      .with("answered", () => config.answeredTemplate)
      .with("dark", () => config.darkTemplate)
      .otherwise(() => config.flickerTemplate);
    return { tone, text: fillSlots(template, slots) };
  };
  const verdict = match(reading)
    .with({ isPartial: false }, () => config.clashVerdict)
    .with({ isTotal: true }, () => config.serialVerdict)
    .otherwise(() => config.uniqueVerdict);
  const isDone = asked.length === signals.length;

  const signalLines = map(signals, (s) => {
    const line = lineOf(s);
    const swatchStyle: React.CSSProperties = { backgroundColor: s.color };
    return (
      <li key={s.id} className={ptl.chip({ tone: line.tone })}>
        <span className={ptl.swatch()} style={swatchStyle} />
        <RichMathText text={line.text} />
      </li>
    );
  });
  const litTex = `${entriesTex(lit)} ${isDone ? "=" : "\\subseteq"} ${names.relation}`;
  const doneNote = isDone && reading.isPartial ? <p className={ptl.note()}><RichMathText text={config.doneNote} /></p> : null;
  return (
    <div className="space-y-3">
      <span className={lab.label({ size: "xs", caps: true })}>{config.signalsLabel}</span>
      <ul className={ptl.chipList()}>
        {signalLines}
      </ul>
      <div className="space-y-1.5">
        <span className={lab.label({ size: "xs", caps: true })}>{config.litLabel}</span>
        <div className={ptl.listing()}>
          <MathTex tex={`${names.relation} = ${entriesTex(relation)}`} />
          <MathTex tex={litTex} />
        </div>
      </div>
      <p className={ptl.verdict({ tone: toneOf(reading) })}>
        <RichMathText text={verdict} />
      </p>
      {doneNote}
    </div>
  );
}
