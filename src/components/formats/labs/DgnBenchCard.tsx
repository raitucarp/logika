"use client";

import React from "react";
import { BookPlus, Dices, FastForward, RotateCcw, StepForward } from "lucide-react";
import { map, size } from "lodash-es";
import type { DgnBenchConfig, DgnNames, DgnPreset } from "@/data/schema/diagonal-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { DgnSongGrid } from "./DgnSongGrid";
import { DgnBenchReadout } from "./DgnBenchReadout";
import { useDgnBench } from "./use-dgn-bench";
import { lab } from "./lab.styles";
import { dgn } from "./DiagonalLabs.styles";

interface DgnBenchCardProps {
  readonly config: DgnBenchConfig;
  readonly names: DgnNames;
  readonly presets: DgnPreset[];
}

/**
 * Lab 1 · Rio's songbook bench. The learner edits (or shuffles, or picks) a page of songs, builds Oma
 * Tine's tune s̄(n) = 1 − s_n(n) beat by beat, and picks any song k to see that the tune parts from it at
 * beat k. Writing the tune on page one only makes a new list, whose own diagonal escapes again.
 */
export function DgnBenchCard({ config, names, presets }: DgnBenchCardProps) {
  const bench = useDgnBench(config, names, presets);
  const { state, tune } = bench;
  const rows = size(state.book);

  const presetButtons = map(presets, ({ id, label }) => {
    const chooseThisPreset = () => bench.choosePreset(id);
    return (
      <button key={id} type="button" onClick={chooseThisPreset} className={lab.toggle({ active: state.presetId === id })}>
        {label}
      </button>
    );
  });
  const addClassName = lab.toggle({ outlined: true, className: bench.canAdd ? "" : "opacity-50" });
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={dgn.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={bench.shuffle} className={lab.toggle({ outlined: true })}>
          <Dices className="mr-1 inline h-3.5 w-3.5" />{config.randomLabel}
        </button>
      </div>
      <div className={dgn.texBox()}><MathTex tex={names.ruleTex} /></div>

      <div className={dgn.layout()}>
        <div className={dgn.panel()}>
          <DgnSongGrid
            book={state.book}
            beats={config.beats}
            names={names}
            tune={tune}
            built={state.built}
            picked={state.picked}
            titles={state.titles}
            onToggle={bench.toggle}
            onPick={bench.pick}
          />
          <p className={lab.label({ className: "text-center" })}>{config.editHint}</p>
          <div className={dgn.row()}>
            <button type="button" onClick={bench.nextBeat} disabled={state.built >= rows} className={lab.toggle({ active: true })}>
              <StepForward className="mr-1 inline h-3.5 w-3.5" />{config.nextBeatLabel}
            </button>
            <button type="button" onClick={bench.playAll} className={lab.toggle({ outlined: true })}>
              <FastForward className="mr-1 inline h-3.5 w-3.5" />{config.playAllLabel}
            </button>
            <button type="button" onClick={bench.resetTune} className={lab.toggle({ outlined: true })}>
              <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetTuneLabel}
            </button>
            <button type="button" onClick={bench.addTune} disabled={!bench.canAdd} className={addClassName}>
              <BookPlus className="mr-1 inline h-3.5 w-3.5" /><RichMathText text={config.addLabel} />
            </button>
          </div>
        </div>
        <DgnBenchReadout
          config={config}
          names={names}
          book={state.book}
          tune={tune}
          built={state.built}
          picked={state.picked}
          added={state.added}
          titles={state.titles}
        />
      </div>
    </section>
  );
}
