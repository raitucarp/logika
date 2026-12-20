"use client";

import React from "react";
import { BookPlus, Dices, FastForward, RotateCcw, StepForward } from "lucide-react";
import { map, size } from "lodash-es";
import type { DgnBenchConfig, DgnNames, DgnPreset } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { DgnSongGrid } from "./DgnSongGrid";
import { DgnBenchReadout } from "./DgnBenchReadout";
import { useDgnBench } from "./use-dgn-bench";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { dgn } from "./DiagonalLabs.styles";
import type { Bit } from "./dgn-math";

interface DgnBenchCardProps {
  readonly config: DgnBenchConfig;
  readonly names: DgnNames;
  readonly presets: DgnPreset[];
}

interface SongBoardProps {
  readonly state: ReturnType<typeof useDgnBench>["state"];
  readonly bench: ReturnType<typeof useDgnBench>;
  readonly config: DgnBenchConfig;
  readonly names: DgnNames;
  readonly tune: Bit[];
}

/** The song book and the buttons that write the new tune. */
function SongBoard({ state, bench, config, names, tune }: SongBoardProps) {
  const rows = size(state.book);
  const addClassName = lab.toggle({ outlined: true, className: bench.canAdd ? "" : "opacity-50" });
  return (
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
      <p className={LAB_LOOKS.centredLabel}>{config.editHint}</p>
      <div className={dgn.row()}>
        <LabAction
          icon={StepForward}
          label={config.nextBeatLabel}
          onClick={bench.nextBeat}
          disabled={state.built >= rows}
          className={LAB_BUTTONS.main}
        />
        <LabAction icon={FastForward} label={config.playAllLabel} onClick={bench.playAll} />
        <LabAction icon={RotateCcw} label={config.resetTuneLabel} onClick={bench.resetTune} />
        <button type={BUTTON_TYPE} onClick={bench.addTune} disabled={!bench.canAdd} className={addClassName}>
          <BookPlus className={LAB_LOOKS.leadingIcon} />
          <RichMathText text={config.addLabel} />
        </button>
      </div>
    </div>
  );
}

/**
 * Lab 1 · Rio's songbook bench. The learner edits (or shuffles, or picks) a page of songs, builds Oma
 * Tine's tune s̄(n) = 1 − s_n(n) beat by beat, and picks any song k to see that the tune parts from it at
 * beat k. Writing the tune on page one only makes a new list, whose own diagonal escapes again.
 */
export function DgnBenchCard({ config, names, presets }: DgnBenchCardProps) {
  const bench = useDgnBench(config, names, presets);
  const { state, tune } = bench;

  const presetButtons = map(presets, ({ id, label }) => {
    const chooseThisPreset = () => bench.choosePreset(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPreset} className={lab.toggle({ active: state.presetId === id })}>
        {label}
      </button>
    );
  });

  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={dgn.row()} label={config.presetsLabel}>
        {presetButtons}
        <LabAction icon={Dices} label={config.randomLabel} onClick={bench.shuffle} />
      </LabelledRow>
      <FormulaBox className={dgn.texBox()} tex={names.ruleTex} />

      <div className={dgn.layout()}>
        <SongBoard state={state} bench={bench} config={config} names={names} tune={tune} />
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
    </LabCard>
  );
}
