"use client";

import React, { useMemo, useState } from "react";
import { Lightbulb, LightbulbOff, Play, RotateCcw } from "lucide-react";
import { find, map, uniq } from "lodash-es";
import type { PtlBeaconConfig, PtlNames, PtlReply, PtlSignal } from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PtlBeacon3D } from "./PtlBeacon3D";
import { PtlBeaconReadout } from "./PtlBeaconReadout";
import { entryKey, readBook, toEntries } from "./ptl-book-math";
import { litPairs, relationOf, repliesBySignal } from "./ptl-beacon-math";
import { lab } from "./lab.styles";
import { ptl } from "./PartialLabs.styles";

interface PtlBeaconCardProps {
  config: PtlBeaconConfig;
  signals: PtlSignal[];
  replies: PtlReply[];
  names: PtlNames;
}

/** Lab 3 · the lighthouse in 3D: boats flash their signals, the lamp answers by the book or stays dark, and the lit pairs build R_f. */
export function PtlBeaconCard({ config, signals, replies, names }: PtlBeaconCardProps) {
  const [bookId, setBookId] = useState(config.books[0]?.id ?? "");
  const [serial, setSerial] = useState(false);
  const [asked, setAsked] = useState<string[]>([]);
  const [pulse, setPulse] = useState({ id: 0, xs: [] as string[] });

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const book = find(config.books, { id: bookId }) ?? config.books[0];
  const relation = useMemo(
    () => relationOf(signalIds, replyIds, toEntries(book?.entries ?? []), toEntries(config.serialFill), serial),
    [signalIds, replyIds, book, config.serialFill, serial]
  );
  const reading = readBook(signalIds, replyIds, relation);
  const lit = litPairs(relation, asked);
  const view = useMemo(
    () => ({ replies: repliesBySignal(signalIds, replyIds, relation), lit: new Set(map(litPairs(relation, asked), entryKey)), pulse }),
    [signalIds, replyIds, relation, asked, pulse]
  );

  const restart = () => setAsked([]);
  const choose = (id: string) => {
    setBookId(id);
    restart();
  };
  const toggleSerial = () => {
    setSerial((s) => !s);
    restart();
  };
  const ask = (xs: string[]) => {
    setAsked((a) => uniq([...a, ...xs]));
    setPulse((p) => ({ id: p.id + 1, xs }));
  };
  const last = pulse.xs.length === 1 ? find(signals, { id: pulse.xs[0] }) : undefined;

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={ptl.row()}>
        <span className={lab.label()}>{config.booksLabel}</span>
        {map(config.books, (b) => (
          <button key={b.id} type="button" onClick={() => choose(b.id)} className={lab.toggle({ active: b.id === book?.id })}>
            <RichMathText text={b.label} />
          </button>
        ))}
      </div>
      {book && <p className={ptl.note()}><RichMathText text={book.note} /></p>}
      <div className={ptl.row()}>
        <button type="button" onClick={toggleSerial} className={lab.toggle({ active: serial, outlined: true })}>
          {serial ? <LightbulbOff className="mr-1 inline h-3.5 w-3.5" /> : <Lightbulb className="mr-1 inline h-3.5 w-3.5" />}
          <RichMathText text={serial ? config.serialOffLabel : config.serialOnLabel} />
        </button>
        <button type="button" onClick={() => ask(signalIds)} className={lab.toggle({ outlined: true })}>
          <Play className="mr-1 inline h-3.5 w-3.5" />{config.askAllLabel}
        </button>
        <button type="button" onClick={restart} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <PtlBeacon3D
        signals={signals}
        replies={replies}
        view={view}
        hint={config.stageHint}
        tag={last ? `${config.pickedPrefix} ${last.id} · ${last.name}` : null}
        onPick={(x) => ask([x])}
      />

      <PtlBeaconReadout config={config} signals={signals} replies={replies} names={names} relation={relation} reading={reading} asked={asked} lit={lit} />
    </section>
  );
}
