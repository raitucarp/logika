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
import type { PulseView } from "./ptl-beacon-motion";
import { ptl } from "./PartialLabs.styles";

interface PtlBeaconCardProps {
  readonly config: PtlBeaconConfig;
  readonly signals: PtlSignal[];
  readonly replies: PtlReply[];
  readonly names: PtlNames;
}

/** Lab 3 · the lighthouse in 3D: boats flash their signals, the lamp answers by the book or stays dark, and the lit pairs build R_f. */
export function PtlBeaconCard({ config, signals, replies, names }: PtlBeaconCardProps) {
  const [bookId, setBookId] = useState(config.books[0]?.id ?? "");
  const [isSerial, setSerial] = useState(false);
  const [asked, setAsked] = useState<string[]>([]);
  const [pulse, setPulse] = useState<PulseView>({ id: 0, xs: [] });

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const book = find(config.books, { id: bookId }) ?? config.books[0];
  const relation = useMemo(
    () => relationOf(signalIds, replyIds, toEntries(book?.entries ?? []), toEntries(config.serialFill), isSerial),
    [signalIds, replyIds, book, config.serialFill, isSerial]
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
    setSerial((wasSerial) => !wasSerial);
    restart();
  };
  const ask = (xs: string[]) => {
    setAsked((a) => uniq([...a, ...xs]));
    setPulse(({ id }) => ({ id: id + 1, xs }));
  };
  const last = pulse.xs.length === 1 ? find(signals, { id: pulse.xs[0] }) : undefined;

  const bookButtons = map(config.books, ({ id, label }) => {
    const chooseBook = () => choose(id);
    return (
      <button key={id} type="button" onClick={chooseBook} className={lab.toggle({ active: id === book?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const bookNote = book ? <p className={ptl.note()}><RichMathText text={book.note} /></p> : null;
  const serialIcon = isSerial ? <LightbulbOff className="mr-1 inline h-3.5 w-3.5" /> : <Lightbulb className="mr-1 inline h-3.5 w-3.5" />;
  const serialLabel = isSerial ? config.serialOffLabel : config.serialOnLabel;
  const askAll = () => ask(signalIds);
  const pickedTag = last ? `${config.pickedPrefix} ${last.id} · ${last.name}` : null;
  const askOne = (x: string) => ask([x]);
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={ptl.row()}>
        <span className={lab.label()}>{config.booksLabel}</span>
        {bookButtons}
      </div>
      {bookNote}
      <div className={ptl.row()}>
        <button type="button" onClick={toggleSerial} className={lab.toggle({ active: isSerial, outlined: true })}>
          {serialIcon}
          <RichMathText text={serialLabel} />
        </button>
        <button type="button" onClick={askAll} className={lab.toggle({ outlined: true })}>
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
        tag={pickedTag}
        onPick={askOne}
      />

      <PtlBeaconReadout config={config} signals={signals} replies={replies} names={names} relation={relation} reading={reading} asked={asked} lit={lit} />
    </section>
  );
}
