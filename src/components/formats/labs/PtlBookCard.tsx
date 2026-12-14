"use client";

import React, { useMemo, useState } from "react";
import { Eraser } from "lucide-react";
import { find, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PtlBookConfig, PtlNames, PtlReply, PtlSignal, PtlTableCopy } from "@/data/schema/partial-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PtlWallGrid } from "./PtlWallGrid";
import { PtlBookChecks } from "./PtlBookChecks";
import { PtlArrowDiagram } from "./PtlArrowDiagram";
import { entriesTex, rangeOf, readBook, setTex, sortEntries, toEntries, toggleEntry, valueOf, type Entry, type SignalRow } from "./ptl-book-math";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

interface PtlBookCardProps {
  config: PtlBookConfig;
  signals: PtlSignal[];
  replies: PtlReply[];
  names: PtlNames;
  copy: PtlTableCopy;
}

/** KaTeX of one signal's state: `f(s) = h` with ↓, `f(p)↑`, or the clash `s` with two replies. */
const rowTex = (fn: string, row: SignalRow, entries: Entry[]) =>
  match(row.status)
    .with("defined", () => `${fn}(${row.x}) \\downarrow, \\;\\; ${fn}(${row.x}) = ${valueOf(entries, row.x)}`)
    .with("undefined", () => `${fn}(${row.x}) \\uparrow`)
    .otherwise(() => `${fn}(${row.x}) = \\,?\\; (${join(row.ys, ", ")})`);

/** Lab 1 · the keeper's code book as Nurul's chalk wall: draw or wipe dots and watch "partial function" and "total" live. */
export function PtlBookCard({ config, signals, replies, names, copy }: PtlBookCardProps) {
  const [mode, setMode] = useState(config.presets[0]?.id ?? "custom");
  const [custom, setCustom] = useState<Entry[]>([]);

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const preset = find(config.presets, { id: mode });
  const entries = sortEntries(signalIds, replyIds, preset ? toEntries(preset.entries) : custom);
  const reading = readBook(signalIds, replyIds, entries);
  const { fn, arrow, domain: a, codomain: b } = names;
  const range = rangeOf(replyIds, entries);

  const toggle = (x: string, y: string) => {
    setCustom(toggleEntry(entries, x, y));
    setMode("custom");
  };
  const clear = () => {
    setCustom([]);
    setMode("custom");
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={ptl.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => setMode(p.id)} className={lab.toggle({ active: mode === p.id })}>
            <RichMathText text={p.label} />
          </button>
        ))}
        <button type="button" onClick={() => setMode("custom")} className={lab.toggle({ active: mode === "custom" })}>
          {config.customLabel}
        </button>
        <button type="button" onClick={clear} className={lab.toggle({ outlined: true })}>
          <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearLabel}
        </button>
      </div>
      <p className={ptl.note()}><RichMathText text={preset ? preset.note : config.customNote} /></p>

      <div className={ptl.layout()}>
        <PtlWallGrid signals={signals} replies={replies} entries={entries} reading={reading} copy={copy} onCell={toggle} />
        <PtlBookChecks config={config} reading={reading} signals={signals} />
      </div>

      <div className={ptl.pair()}>
        <div className={ptl.frame()}>
          <span className={lab.label({ size: "xs", caps: true })}><RichMathText text={copy.arrowLabel} /></span>
          <PtlArrowDiagram
            signals={signals}
            replies={replies}
            entries={entries}
            reading={reading}
            domainName={a}
            codomainName={b}
            definedMark={copy.definedMark}
            undefinedMark={copy.undefinedMark}
            litY={reading.isPartial ? range : []}
          />
        </div>
        <div className="space-y-2">
          <span className={lab.label({ size: "xs", caps: true })}>{config.listingLabel}</span>
          <div className={ptl.listing()}>
            <MathTex tex={`${reading.isPartial ? names.graph : names.relation} = ${entriesTex(entries)}`} />
            {reading.isPartial && <MathTex tex={`${fn} \\colon ${a} ${arrow} ${b}`} />}
            {reading.isPartial && <MathTex tex={`\\operatorname{dom} ${fn} = ${setTex(reading.dom)}, \\quad \\operatorname{ran} ${fn} = ${setTex(range)}`} />}
            {map(reading.rows, (row) => <MathTex key={row.x} tex={rowTex(fn, row, entries)} />)}
          </div>
          {reading.isPartial && <p className={ptl.note()}><RichMathText text={isEmpty(reading.dom) ? config.emptyNote : config.domNote} /></p>}
        </div>
      </div>
    </section>
  );
}
