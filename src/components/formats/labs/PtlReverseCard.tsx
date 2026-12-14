"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { PtlNames, PtlReply, PtlReverseConfig, PtlSignal } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PtlStripPanel } from "./PtlStripPanel";
import { PtlReverseTables } from "./PtlReverseTables";
import { PtlReverseClaims } from "./PtlReverseClaims";
import { cycleReply, readBook, sortEntries, toEntries, type Entry } from "./ptl-book-math";
import { buildReverse, claimOne, claimTwo, shareWitness } from "./ptl-reverse-math";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

interface PtlReverseCardProps {
  config: PtlReverseConfig;
  signals: PtlSignal[];
  replies: PtlReply[];
  names: PtlNames;
}

/** Lab 2 · the dark point of 1/x, then the book read backwards: g(y) is the unique signal answered by y. */
export function PtlReverseCard({ config, signals, replies, names }: PtlReverseCardProps) {
  const [presetId, setPresetId] = useState(config.presets[0]?.id ?? "");
  const [entries, setEntries] = useState<Entry[]>(() => toEntries(config.presets[0]?.entries ?? []));

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const sorted = sortEntries(signalIds, replyIds, entries);
  const reading = readBook(signalIds, replyIds, sorted);
  const rows = buildReverse(signalIds, replyIds, sorted);
  const preset = find(config.presets, { id: presetId });

  const choose = (id: string) => {
    setPresetId(id);
    setEntries(toEntries(find(config.presets, { id })?.entries ?? []));
  };
  const cycle = (x: string) => {
    setEntries((e) => cycleReply(replyIds, e, x));
    setPresetId("");
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <PtlStripPanel config={config.strip} />

      <div className={ptl.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => choose(p.id)} className={lab.toggle({ active: p.id === presetId })}>
            <RichMathText text={p.label} />
          </button>
        ))}
      </div>
      <p className={ptl.note()}><RichMathText text={preset ? preset.note : config.cycleHint} /></p>
      <p className="text-sm leading-relaxed text-ink-soft"><RichMathText text={config.gRule} /></p>

      <div className={ptl.panel({ className: "space-y-5" })}>
        <PtlReverseTables config={config} signals={signals} replies={replies} names={names} entries={sorted} rows={rows} onCycle={cycle} />
        <PtlReverseClaims
          config={config}
          names={names}
          one={claimOne(reading.dom, sorted, rows)}
          two={claimTwo(rows, sorted)}
          witness={shareWitness(rows)}
        />
      </div>
    </section>
  );
}
