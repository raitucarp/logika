"use client";

import React from "react";
import { FastForward, Hash, Minus, Plus, RotateCcw } from "lucide-react";
import type { PalBenchConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { StepButton } from "./StepButton";
import { PalSeatStrip } from "./PalSeatStrip";
import { PalSourceArray } from "./PalSourceArray";
import { PalBenchReadout } from "./PalBenchReadout";
import { usePalBench } from "./use-pal-bench";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { pal } from "./PairingAltLabs.styles";
import type { PalPlacement } from "./pal-math";

const PAL_BENCH_CARD_COUNT_SLIDER = { type: RANGE_TYPE, min: 0, className: pal.slider() } as const;

interface BenchReadoutsProps {
  readonly config: PalBenchConfig;
  readonly names: PalNames;
  readonly bench: ReturnType<typeof usePalBench>;
  readonly count: number;
  readonly last: PalPlacement | null;
  readonly clan: number | null;
}

/** The array the seats come from, beside what Atuk Umar says. */
function BenchReadouts({ config, names, bench, count, last, clan }: BenchReadoutsProps) {
  return (
    <div className={pal.layout()}>
      <LabelledRow className={pal.panel()} label={config.arrayTitle} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <PalSourceArray
          config={config}
          names={names}
          bySeat={bench.bySeat}
          count={count}
          isCodeMode={bench.isCodeMode}
          lit={last?.n ?? clan}
        />
      </LabelledRow>
      <div className={pal.panel()}>
        <PalBenchReadout config={config} names={names} plan={bench.plan} count={count} last={last} clan={clan} upcoming={bench.upcoming} />
      </div>
    </div>
  );
}

interface SeatControlsProps {
  readonly bench: ReturnType<typeof usePalBench>;
  readonly config: PalBenchConfig;
  readonly countLess: () => void;
  readonly total: number;
  readonly count: number;
  readonly changeCount: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
  readonly countMore: () => void;
  readonly resetCount: () => void;
}

/** Seat people one by one, or a whole clan at once. */
function SeatControls({ bench, config, countLess, total, count, changeCount, countMore, resetCount }: SeatControlsProps) {
  const codeModeLabel = bench.isCodeMode ? config.seatModeLabel : config.codeModeLabel;
  const codeButtonClassName = lab.toggle({ active: bench.isCodeMode, outlined: true });
  return (
    <LabelledRow className={LAB_STACKS.regular} label={config.countLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={pal.sliderRow()}>
        <StepButton icon={Minus} label={config.stepBackLabel} onClick={countLess} />
        <input {...PAL_BENCH_CARD_COUNT_SLIDER} max={total} value={count} onChange={changeCount} aria-label={config.countLabel} />
        <StepButton icon={Plus} label={config.stepForwardLabel} onClick={countMore} />
      </div>
      <div className={pal.row()}>
        <span className={pal.value()}>{count}</span>
        <LabAction
          icon={FastForward}
          label={config.clanLabel}
          onClick={bench.nextClan}
          disabled={count >= total}
          className={LAB_BUTTONS.main}
        />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={resetCount} />
        <LabAction icon={Hash} label={codeModeLabel} onClick={bench.toggleCode} className={codeButtonClassName} />
      </div>
    </LabelledRow>
  );
}

/**
 * Lab 1 · Atuk Umar seats the jalur. Clan 0 takes every other empty seat from the bow, clan 1 every other
 * seat still empty, and so on; the source's array fills beside the canoe, row n holding the 2ⁿ × odd seats.
 */
export function PalBenchCard({ config, names }: { readonly config: PalBenchConfig; readonly names: PalNames }) {
  const bench = usePalBench(config);
  const { count, total, last, clan } = bench;

  const countLess = () => bench.setCount(count - 1);
  const changeCount = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => bench.setCount(Number(target.value));
  const countMore = () => bench.setCount(count + 1);
  const resetCount = () => bench.setCount(0);

  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <PalSeatStrip config={config} names={names} bySeat={bench.bySeat} count={count} clan={clan} />
      <div className={pal.legend()}>
        <LegendItem className={pal.legendItem()} swatch={pal.swatch()} label={config.nextLegend} />
      </div>

      <SeatControls
        bench={bench}
        config={config}
        countLess={countLess}
        total={total}
        count={count}
        changeCount={changeCount}
        countMore={countMore}
        resetCount={resetCount}
      />
      <FormulaBox className={pal.texBox()} tex={names.formulaTex} />

      <BenchReadouts config={config} names={names} bench={bench} count={count} last={last} clan={clan} />
    </LabCard>
  );
}
