"use client";

import React, { useMemo, useState } from "react";
import { PiDiceFiveBold, PiPlayBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { find, join, map, range } from "lodash-es";
import type { DiagonalKolintangConfiguration, DiagonalNames, DiagonalPreset } from "@/data/schema/diagonal-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { DiagonalKolintang3D } from "./DiagonalKolintang3D";
import { beatSlots } from "./DiagonalBenchReadout";
import { antiDiagonal, bookOf, randomBook, type Book } from "./diagonal-math";
import { fillSlots } from "./enumeration-math";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { diagonal } from "./DiagonalLabs.styles";

interface DiagonalKolintangCardProps {
  readonly configuration: DiagonalKolintangConfiguration;
  readonly names: DiagonalNames;
  readonly presets: DiagonalPreset[];
}

const SUB = "₀₁₂₃₄₅₆₇₈₉";

const toSubscriptDigit = (digit: string) => SUB.charAt(Number(digit));
const subscript = (number: number) => join(map(String(number), toSubscriptDigit), "");

const DIAGONAL_KOLINTANG_CARD_DONE_STEP = { className: diagonal.step({ tone: "done" }) } as const;

const increasePlayId = (current: number) => current + 1;

/** Lab 3 · the kolintang in 3D: Oma Tine's mallet reads the glowing diagonal and plays it flipped on her own row. */
export function DiagonalKolintangCard({ configuration, names, presets }: DiagonalKolintangCardProps) {
  const pageOf = (id: string): Book =>
    bookOf(find(presets, { id })?.songs ?? [], configuration.beats, configuration.songs);
  const titlesOf = (id: string) => map(find(presets, { id })?.songs ?? [], "title");
  const [presetId, setPresetId] = useState<string | null>(configuration.startPreset);
  const createInitialBook = () => pageOf(configuration.startPreset);
  const [book, setBook] = useState<Book>(createInitialBook);
  const createInitialTitles = () => titlesOf(configuration.startPreset);
  const [titles, setTitles] = useState<string[]>(createInitialTitles);
  const [playId, setPlayId] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const tune = useMemo(() => antiDiagonal(book), [book]);
  const tags = useMemo(() => {
    const fillSlotsSong = (song: number) => fillSlots(configuration.rowTag, { k: subscript(song) });
    return [configuration.tuneTag, ...map(range(1, configuration.songs + 1), fillSlotsSong)];
  }, [configuration.tuneTag, configuration.rowTag, configuration.songs]);
  const view = useMemo(() => ({ book, tune, playId, picked, tags }), [book, tune, playId, picked, tags]);

  const fresh = (next: Book, id: string | null) => {
    setBook(next);
    setTitles(id === null ? [] : titlesOf(id));
    setPresetId(id);
    setPlayId(0);
    setPicked(null);
  };
  const tuneText = `${join(tune, " ")} ${names.moreMark}`;
  const renderPresetButton = ({ id, label }: DiagonalPreset) => {
    const openPreset = () => fresh(pageOf(id), id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={openPreset} className={lab.toggle({ active: presetId === id })}>
        {label}
      </button>
    );
  };

  const presetButtons = map(presets, renderPresetButton);
  const shuffleBook = () => fresh(randomBook(configuration.songs, configuration.beats, Math.random), null);
  const playNext = () => setPlayId(increasePlayId);
  const stopPlaying = () => setPlayId(0);
  const pickedTag = picked === null ? null : fillSlots(configuration.pickedTemplate, { k: picked });
  const togglePicked = (songNumber: number) => {
    const updatePicked = (current: number | null) => (current === songNumber ? null : songNumber);
    return setPicked(updatePicked);
  };
  const tuneLine =
    playId > 0 ? (
      <RichLine
        className={DIAGONAL_KOLINTANG_CARD_DONE_STEP.className}
        text={fillSlots(configuration.tuneLine, { list: tuneText })}
      />
    ) : null;
  const differClassName = diagonal.step({ tone: picked === null ? "idle" : "differ" });
  const differText =
    picked === null
      ? configuration.idleLine
      : fillSlots(configuration.differLine, beatSlots(names, book, tune, picked, titles));
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={diagonal.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <LabAction icon={PiDiceFiveBold} label={configuration.shuffleLabel} onClick={shuffleBook} />
      </LabelledRow>
      <div className={diagonal.row()}>
        <LabAction icon={PiPlayBold} label={configuration.playLabel} onClick={playNext} className={LAB_BUTTONS.main} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={stopPlaying} />
      </div>

      <DiagonalKolintang3D
        songs={configuration.songs}
        beats={configuration.beats}
        view={view}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={togglePicked}
      />

      <div className={diagonal.steps()}>
        {tuneLine}
        <RichLine className={differClassName} text={differText} />
      </div>
    </LabCard>
  );
}
