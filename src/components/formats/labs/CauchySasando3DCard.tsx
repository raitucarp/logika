"use client";

import {
  PiCaretLeftBold,
  PiCaretRightBold,
  PiPauseBold,
  PiPlayBold,
  PiArrowCounterClockwiseBold,
} from "react-icons/pi";
import type { CauchySasandoConfiguration } from "@/data/schema/cauchy-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabLegend } from "./LabLegend";
import { RichLine } from "./RichLine";
import { CauchySasando3D } from "./CauchySasando3D";
import { CauchyChips } from "./CauchyControls";
import { useCauchySasando } from "./use-cauchy-sasando";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { cauchy } from "./CauchyLabs.styles";
import { CAUCHY_SASANDO_3D_CARD, SasandoReadout } from "./cauchy-sasando3d-card-parts";

interface HalvingButtonsProps {
  readonly state: ReturnType<typeof useCauchySasando>;
  readonly configuration: CauchySasandoConfiguration;
  readonly isAtEnd: boolean;
}

/** Step through the halvings, or let them run. */
function HalvingButtons({ state, configuration, isAtEnd }: HalvingButtonsProps) {
  const playIcon = state.isLive ? (
    <PiPauseBold className={LAB_LOOKS.leadingIcon} />
  ) : (
    <PiPlayBold className={LAB_LOOKS.leadingIcon} />
  );
  const playLabel = state.isLive ? configuration.pauseLabel : configuration.playLabel;
  const isAtStart = state.halvingCount === 0;
  const playButtonClassName = lab.toggle({ active: state.isLive, outlined: true });
  const isUntouched = state.halvingCount === 0;
  return (
    <div className={cauchy.row()}>
      <LabAction icon={PiCaretLeftBold} label={configuration.backLabel} onClick={state.back} disabled={isAtStart} />
      <button type={BUTTON_TYPE} onClick={state.step} disabled={isAtEnd} className={lab.toggle({ active: !isAtEnd })}>
        {configuration.stepLabel}
        <PiCaretRightBold {...CAUCHY_SASANDO_3D_CARD.trailingIcon} />
      </button>
      <button type={BUTTON_TYPE} onClick={state.togglePlay} disabled={isAtEnd} className={playButtonClassName}>
        {playIcon}
        {playLabel}
      </button>
      <LabAction
        icon={PiArrowCounterClockwiseBold}
        label={configuration.resetLabel}
        onClick={state.reset}
        disabled={isUntouched}
      />
    </div>
  );
}

interface CauchySasando3DCardProps {
  readonly configuration: CauchySasandoConfiguration;
  readonly mark: string;
}

/**
 * Lab 3 · the sasando in 3D: Ita tunes a string of Bapa Lodo's sasando from above and from below, halving the gap
 * with every turn of the peg, while the bamboo scale beside it zooms in two times at every step.
 */
export function CauchySasando3DCard({ configuration, mark }: CauchySasando3DCardProps) {
  const state = useCauchySasando(configuration, mark);
  const isAtEnd = state.halvingCount >= configuration.maxSteps;

  const legendEntries = [
    { swatch: CAUCHY_SASANDO_3D_CARD.firstSwatch.className, label: configuration.legendUpper },
    { swatch: CAUCHY_SASANDO_3D_CARD.secondSwatch.className, label: configuration.legendLower },
    { swatch: CAUCHY_SASANDO_3D_CARD.ceilingSwatch.className, label: configuration.legendMidpoint },
    { swatch: CAUCHY_SASANDO_3D_CARD.leastUpperBoundSwatch.className, label: configuration.legendLeastUpperBound },
  ];
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <CauchyChips
        label={configuration.setsLabel}
        items={configuration.sets}
        active={state.setIndex}
        onPick={state.chooseSet}
      />
      <RichLine className={cauchy.texBox()} text={state.set.setTex} />
      <HalvingButtons state={state} configuration={configuration} isAtEnd={isAtEnd} />

      <CauchySasando3D
        setId={state.set.id}
        rows={state.views}
        stepNumber={state.halvingCount}
        leastUpperBound={state.leastUpperBound}
        leastUpperBoundText={state.leastUpperBoundText}
        picked={state.picked}
        hint={configuration.stageHint}
        tag={state.tag}
        onPick={state.pick}
      />
      <LabLegend entries={legendEntries} className={cauchy.legend()} itemClassName={cauchy.legendItem()} />

      <SasandoReadout state={state} configuration={configuration} isAtEnd={isAtEnd} mark={mark} />
    </LabCard>
  );
}
