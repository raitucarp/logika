"use client";

import React from "react";
import {
  PiBookBookmarkBold,
  PiDiceFiveBold,
  PiFastForwardBold,
  PiArrowCounterClockwiseBold,
  PiSkipForwardBold,
} from "react-icons/pi";
import { map, size } from "lodash-es";
import type { DiagonalBenchConfiguration, DiagonalNames, DiagonalPreset } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { DiagonalSongGrid } from "./DiagonalSongGrid";
import { DiagonalBenchReadout } from "./DiagonalBenchReadout";
import { useDiagonalBench } from "./use-diagonal-bench";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { diagonal } from "./DiagonalLabs.styles";
import type { Bit } from "./diagonal-math";

interface DiagonalBenchCardProps {
  readonly configuration: DiagonalBenchConfiguration;
  readonly names: DiagonalNames;
  readonly presets: DiagonalPreset[];
}

interface SongBoardProps {
  readonly state: ReturnType<typeof useDiagonalBench>["state"];
  readonly bench: ReturnType<typeof useDiagonalBench>;
  readonly configuration: DiagonalBenchConfiguration;
  readonly names: DiagonalNames;
  readonly tune: Bit[];
}

/** The song book and the buttons that write the new tune. */
function SongBoard({ state, bench, configuration, names, tune }: SongBoardProps) {
  const rows = size(state.book);
  const addClassName = lab.toggle({ outlined: true, className: bench.canAdd ? "" : "opacity-50" });
  return (
    <div className={diagonal.panel()}>
      <DiagonalSongGrid
        book={state.book}
        beats={configuration.beats}
        names={names}
        tune={tune}
        built={state.built}
        picked={state.picked}
        titles={state.titles}
        onToggle={bench.toggle}
        onPick={bench.pick}
      />
      <p className={LAB_LOOKS.centredLabel}>{configuration.editHint}</p>
      <div className={diagonal.row()}>
        <LabAction
          icon={PiSkipForwardBold}
          label={configuration.nextBeatLabel}
          onClick={bench.nextBeat}
          disabled={state.built >= rows}
          className={LAB_BUTTONS.main}
        />
        <LabAction icon={PiFastForwardBold} label={configuration.playAllLabel} onClick={bench.playAll} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetTuneLabel} onClick={bench.resetTune} />
        <button type={BUTTON_TYPE} onClick={bench.addTune} disabled={!bench.canAdd} className={addClassName}>
          <PiBookBookmarkBold className={LAB_LOOKS.leadingIcon} />
          <RichMathText text={configuration.addLabel} />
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
export function DiagonalBenchCard({ configuration, names, presets }: DiagonalBenchCardProps) {
  const bench = useDiagonalBench(configuration, names, presets);
  const { state, tune } = bench;
  const renderPresetButton = ({ id, label }: DiagonalPreset) => {
    const chooseThisPreset = () => bench.choosePreset(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseThisPreset}
        className={lab.toggle({ active: state.presetId === id })}
      >
        {label}
      </button>
    );
  };

  const presetButtons = map(presets, renderPresetButton);

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <LabelledRow className={diagonal.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <LabAction icon={PiDiceFiveBold} label={configuration.randomLabel} onClick={bench.shuffle} />
      </LabelledRow>
      <FormulaBox className={diagonal.texBox()} tex={names.ruleTex} />

      <div className={diagonal.layout()}>
        <SongBoard state={state} bench={bench} configuration={configuration} names={names} tune={tune} />
        <DiagonalBenchReadout
          configuration={configuration}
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
