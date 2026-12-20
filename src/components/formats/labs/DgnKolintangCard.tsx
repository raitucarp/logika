"use client";

import React, { useMemo, useState } from "react";
import { Dices, Play, RotateCcw } from "lucide-react";
import { find, join, map, range } from "lodash-es";
import type { DgnKolintangConfig, DgnNames, DgnPreset } from "@/data/schema/diagonal-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { DgnKolintang3D } from "./DgnKolintang3D";
import { beatSlots } from "./DgnBenchReadout";
import { antiDiagonal, bookOf, randomBook, type Book } from "./dgn-math";
import { fillSlots } from "./enm-math";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { dgn } from "./DiagonalLabs.styles";

interface DgnKolintangCardProps {
  readonly config: DgnKolintangConfig;
  readonly names: DgnNames;
  readonly presets: DgnPreset[];
}

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const subscript = (k: number) =>
  join(
    map(String(k), (d) => SUB.charAt(Number(d))),
    "",
  );

const DGN_KOLINTANG_CARD_DONE_STEP = { className: dgn.step({ tone: "done" }) } as const;

/** Lab 3 · the kolintang in 3D: Oma Tine's mallet reads the glowing diagonal and plays it flipped on her own row. */
export function DgnKolintangCard({ config, names, presets }: DgnKolintangCardProps) {
  const pageOf = (id: string): Book => bookOf(find(presets, { id })?.songs ?? [], config.beats, config.songs);
  const titlesOf = (id: string) => map(find(presets, { id })?.songs ?? [], "title");
  const [presetId, setPresetId] = useState<string | null>(config.startPreset);
  const [book, setBook] = useState<Book>(() => pageOf(config.startPreset));
  const [titles, setTitles] = useState<string[]>(() => titlesOf(config.startPreset));
  const [playId, setPlayId] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const tune = useMemo(() => antiDiagonal(book), [book]);
  const tags = useMemo(
    () => [config.tuneTag, ...map(range(1, config.songs + 1), (k) => fillSlots(config.rowTag, { k: subscript(k) }))],
    [config.tuneTag, config.rowTag, config.songs],
  );
  const view = useMemo(() => ({ book, tune, playId, picked, tags }), [book, tune, playId, picked, tags]);

  const fresh = (next: Book, id: string | null) => {
    setBook(next);
    setTitles(id === null ? [] : titlesOf(id));
    setPresetId(id);
    setPlayId(0);
    setPicked(null);
  };
  const tuneText = `${join(tune, " ")} ${names.moreMark}`;

  const presetButtons = map(presets, ({ id, label }) => {
    const openPreset = () => fresh(pageOf(id), id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={openPreset} className={lab.toggle({ active: presetId === id })}>
        {label}
      </button>
    );
  });
  const shuffleBook = () => fresh(randomBook(config.songs, config.beats, Math.random), null);
  const playNext = () => setPlayId((k) => k + 1);
  const stopPlaying = () => setPlayId(0);
  const pickedTag = picked === null ? null : fillSlots(config.pickedTemplate, { k: picked });
  const togglePicked = (k: number) => setPicked((p) => (p === k ? null : k));
  const tuneLine =
    playId > 0 ? (
      <RichLine className={DGN_KOLINTANG_CARD_DONE_STEP.className} text={fillSlots(config.tuneLine, { list: tuneText })} />
    ) : null;
  const differClassName = dgn.step({ tone: picked === null ? "idle" : "differ" });
  const differText = picked === null ? config.idleLine : fillSlots(config.differLine, beatSlots(names, book, tune, picked, titles));
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={dgn.row()} label={config.presetsLabel}>
        {presetButtons}
        <LabAction icon={Dices} label={config.shuffleLabel} onClick={shuffleBook} />
      </LabelledRow>
      <div className={dgn.row()}>
        <LabAction icon={Play} label={config.playLabel} onClick={playNext} className={LAB_BUTTONS.main} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={stopPlaying} />
      </div>

      <DgnKolintang3D songs={config.songs} beats={config.beats} view={view} hint={config.stageHint} tag={pickedTag} onPick={togglePicked} />

      <div className={dgn.steps()}>
        {tuneLine}
        <RichLine className={differClassName} text={differText} />
      </div>
    </LabCard>
  );
}
