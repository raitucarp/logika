"use client";

import React, { useMemo, useState } from "react";
import { PiLightbulbFilamentBold, PiLightbulbBold, PiPlayBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { find, map, uniq } from "lodash-es";
import type {
  PartialFunctionBeaconConfiguration,
  PartialFunctionNames,
  PartialFunctionReply,
  PartialFunctionSignal,
  PartialFunctionBookPreset,
} from "@/data/schema/partial-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PartialFunctionBeacon3D } from "./PartialFunctionBeacon3D";
import { PartialFunctionBeaconReadout } from "./PartialFunctionBeaconReadout";
import { entryKey, readBook, toEntries } from "./partial-function-book-math";
import { litPairs, relationOf, repliesBySignal } from "./partial-function-beacon-math";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import type { PulseView } from "./partial-function-beacon-motion";
import { partialFunction } from "./PartialLabs.styles";

interface PartialFunctionBeaconCardProps {
  readonly configuration: PartialFunctionBeaconConfiguration;
  readonly signals: PartialFunctionSignal[];
  readonly replies: PartialFunctionReply[];
  readonly names: PartialFunctionNames;
}

const toggleSerialForToggleSerial = (wasSerial: boolean) => !wasSerial;

/** Lab 3 · the lighthouse in 3D: boats flash their signals, the lamp answers by the book or stays dark, and the lit pairs build R_f. */
export function PartialFunctionBeaconCard({ configuration, signals, replies, names }: PartialFunctionBeaconCardProps) {
  const [bookId, setBookId] = useState(configuration.books[0]?.id ?? "");
  const [isSerial, setSerial] = useState(false);
  const [asked, setAsked] = useState<string[]>([]);
  const [pulse, setPulse] = useState<PulseView>({ id: 0, signals: [] });

  const signalIds = useMemo(() => map(signals, "id"), [signals]);
  const replyIds = useMemo(() => map(replies, "id"), [replies]);
  const book = find(configuration.books, { id: bookId }) ?? configuration.books[0];
  const relation = useMemo(
    () =>
      relationOf(signalIds, replyIds, toEntries(book?.entries ?? []), toEntries(configuration.serialFill), isSerial),
    [signalIds, replyIds, book, configuration.serialFill, isSerial]
  );
  const reading = readBook(signalIds, replyIds, relation);
  const lit = litPairs(relation, asked);
  const view = useMemo(
    () => ({
      replies: repliesBySignal(signalIds, replyIds, relation),
      lit: new Set(map(litPairs(relation, asked), entryKey)),
      pulse,
    }),
    [signalIds, replyIds, relation, asked, pulse]
  );

  const restart = () => setAsked([]);
  const choose = (id: string) => {
    setBookId(id);
    restart();
  };
  const toggleSerial = () => {
    setSerial(toggleSerialForToggleSerial);
    restart();
  };
  const ask = (xValues: string[]) => {
    const updateAsked = (current: string[]) => uniq([...current, ...xValues]);
    setAsked(updateAsked);
    const updateIdAndSignals = ({ id }: PulseView) => ({ id: id + 1, signals: xValues });
    setPulse(updateIdAndSignals);
  };
  const last = pulse.signals.length === 1 ? find(signals, { id: pulse.signals[0] }) : undefined;
  const renderBookButton = ({ id, label }: PartialFunctionBookPreset) => {
    const chooseBook = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseBook} className={lab.toggle({ active: id === book?.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const bookButtons = map(configuration.books, renderBookButton);
  const bookNote = book ? <RichLine className={partialFunction.note()} text={book.note} /> : null;
  const serialIcon = isSerial ? (
    <PiLightbulbBold className={LAB_LOOKS.leadingIcon} />
  ) : (
    <PiLightbulbFilamentBold className={LAB_LOOKS.leadingIcon} />
  );
  const serialLabel = isSerial ? configuration.serialOffLabel : configuration.serialOnLabel;
  const askAll = () => ask(signalIds);
  const pickedTag = last ? `${configuration.pickedPrefix} ${last.id} · ${last.name}` : null;
  const askOne = (x: string) => ask([x]);
  const serialButtonClassName = lab.toggle({ active: isSerial, outlined: true });
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={partialFunction.row()} label={configuration.booksLabel}>
        {bookButtons}
      </LabelledRow>
      {bookNote}
      <div className={partialFunction.row()}>
        <button type={BUTTON_TYPE} onClick={toggleSerial} className={serialButtonClassName}>
          {serialIcon}
          <RichMathText text={serialLabel} />
        </button>
        <LabAction icon={PiPlayBold} label={configuration.askAllLabel} onClick={askAll} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={restart} />
      </div>

      <PartialFunctionBeacon3D
        signals={signals}
        replies={replies}
        view={view}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={askOne}
      />

      <PartialFunctionBeaconReadout
        configuration={configuration}
        signals={signals}
        replies={replies}
        names={names}
        relation={relation}
        reading={reading}
        asked={asked}
        lit={lit}
      />
    </LabCard>
  );
}
