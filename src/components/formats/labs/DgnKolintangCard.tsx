"use client";

import React, { useMemo, useState } from "react";
import { Dices, Play, RotateCcw } from "lucide-react";
import { find, join, map, range } from "lodash-es";
import type { DgnKolintangConfig, DgnNames, DgnPreset } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { DgnKolintang3D } from "./DgnKolintang3D";
import { beatSlots } from "./DgnBenchReadout";
import { antiDiagonal, bookOf, randomBook, type Book } from "./dgn-math";
import { fillSlots } from "./enm-math";
import { lab } from "./lab.styles";
import { dgn } from "./DiagonalLabs.styles";

interface DgnKolintangCardProps {
  readonly config: DgnKolintangConfig;
  readonly names: DgnNames;
  readonly presets: DgnPreset[];
}

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const subscript = (k: number) => join(map(String(k), (d) => SUB.charAt(Number(d))), "");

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
    [config.tuneTag, config.rowTag, config.songs]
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
      <button key={id} type="button" onClick={openPreset} className={lab.toggle({ active: presetId === id })}>
        {label}
      </button>
    );
  });
  const shuffleBook = () => fresh(randomBook(config.songs, config.beats, Math.random), null);
  const playNext = () => setPlayId((k) => k + 1);
  const stopPlaying = () => setPlayId(0);
  const pickedTag = picked === null ? null : fillSlots(config.pickedTemplate, { k: picked });
  const togglePicked = (k: number) => setPicked((p) => (p === k ? null : k));
  const tuneLine = playId > 0 ? (
    <p className={dgn.step({ tone: "done" })}>
      <RichMathText text={fillSlots(config.tuneLine, { list: tuneText })} />
    </p>
  ) : null;
  const differClassName = dgn.step({ tone: picked === null ? "idle" : "differ" });
  const differText = picked === null ? config.idleLine : fillSlots(config.differLine, beatSlots(names, book, tune, picked, titles));
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={dgn.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={shuffleBook} className={lab.toggle({ outlined: true })}>
          <Dices className="mr-1 inline h-3.5 w-3.5" />{config.shuffleLabel}
        </button>
      </div>
      <div className={dgn.row()}>
        <button type="button" onClick={playNext} className={lab.toggle({ active: true })}>
          <Play className="mr-1 inline h-3.5 w-3.5" />{config.playLabel}
        </button>
        <button type="button" onClick={stopPlaying} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <DgnKolintang3D
        songs={config.songs}
        beats={config.beats}
        view={view}
        hint={config.stageHint}
        tag={pickedTag}
        onPick={togglePicked}
      />

      <div className={dgn.steps()}>
        {tuneLine}
        <p className={differClassName}>
          <RichMathText text={differText} />
        </p>
      </div>
    </section>
  );
}
