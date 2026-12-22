"use client";

import React, { useMemo, useState } from "react";
import { PiPauseBold, PiPlayBold, PiArrowCounterClockwiseBold, PiSkipForwardBold } from "react-icons/pi";
import { find, map } from "lodash-es";
import type { ZigBenchConfiguration, ZigOrderId, ZigOrderCopy } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ZigBenchField } from "./ZigBenchField";
import { ZigBenchReadout } from "./ZigBenchReadout";
import { useZigPlay } from "./use-zig-play";
import { fillSlots, walkOf, type Pan } from "./zig-math";
import { LAB_BADGES, LAB_LOOKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

const ZIG_BENCH_CARD_STEP_SLIDER = { type: RANGE_TYPE, min: 0, className: zig.slider() } as const;

interface FieldBoardProps {
  readonly walk: Pan[];
  readonly configuration: ZigBenchConfiguration;
  readonly pick: Pan;
  readonly setPick: React.Dispatch<React.SetStateAction<Pan>>;
}

/** The field of pans and the walk through it. */
function FieldBoard({ walk, configuration, pick, setPick }: FieldBoardProps) {
  return (
    <div className={zig.panel()}>
      <div className={zig.field()}>
        <ZigBenchField
          walk={walk}
          size={configuration.size}
          pick={pick}
          rowAxis={configuration.rowAxis}
          columnAxis={configuration.columnAxis}
          onPick={setPick}
        />
      </div>
      <RichLine className={LAB_LOOKS.smallLabel} text={configuration.pickHint} />
    </div>
  );
}

interface StepControlsProps {
  readonly play: ReturnType<typeof useZigPlay>;
  readonly configuration: ZigBenchConfiguration;
  readonly stepOnce: () => void;
  readonly restartSteps: () => void;
}

/** Play the walk, take one step, or start again. */
function StepControls({ play, configuration, stepOnce, restartSteps }: StepControlsProps) {
  const playIcon = play.isRunning ? (
    <PiPauseBold className={LAB_LOOKS.leadingIcon} />
  ) : (
    <PiPlayBold className={LAB_LOOKS.leadingIcon} />
  );
  const playLabel = play.isRunning ? configuration.pauseLabel : configuration.playLabel;
  const playButtonClassName = lab.toggle({ active: play.isRunning, outlined: true });
  return (
    <div className={zig.row()}>
      <button type={BUTTON_TYPE} onClick={play.toggle} className={playButtonClassName}>
        {playIcon}
        {playLabel}
      </button>
      <LabAction
        icon={PiSkipForwardBold}
        label={configuration.stepLabel}
        onClick={stepOnce}
        disabled={play.steps >= configuration.maxSteps}
      />
      <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={restartSteps} />
      <span className={LAB_BADGES.selection}>{fillSlots(configuration.stepsTemplate, { k: play.steps })}</span>
    </div>
  );
}

interface ZigBenchCardProps {
  readonly configuration: ZigBenchConfiguration;
}

/** Lab 1 · the raking bench: pick an order, step the rake, and see which pans of the endless field already have a tally number. */
export function ZigBenchCard({ configuration }: ZigBenchCardProps) {
  const [orderId, setOrderId] = useState<ZigOrderId>(configuration.start.order);
  const [pick, setPick] = useState<Pan>(configuration.start.pick);
  const play = useZigPlay(configuration.maxSteps, configuration.start.steps);
  const order = find(configuration.orders, { id: orderId }) ?? configuration.orders[0];
  const walk = useMemo(() => walkOf(order.id, play.steps), [order.id, play.steps]);

  const choose = (id: ZigOrderId) => {
    setOrderId(id);
    play.setSteps(0);
  };
  const renderOrderButton = ({ id, label }: ZigOrderCopy) => {
    const chooseOrder = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseOrder} className={lab.toggle({ active: id === order.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const orderButtons = map(configuration.orders, renderOrderButton);

  const stepOnce = () => play.setSteps(play.steps + 1);
  const restartSteps = () => play.setSteps(0);
  const changeSteps = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    play.setSteps(Number(target.value));

  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={zig.row()} label={configuration.ordersLabel}>
        {orderButtons}
      </LabelledRow>
      <RichLine className={zig.note()} text={order.note} />

      <StepControls play={play} configuration={configuration} stepOnce={stepOnce} restartSteps={restartSteps} />
      <input
        {...ZIG_BENCH_CARD_STEP_SLIDER}
        max={configuration.maxSteps}
        value={play.steps}
        onChange={changeSteps}
        aria-label={fillSlots(configuration.stepsTemplate, { k: play.steps })}
      />

      <div className={zig.layout()}>
        <FieldBoard walk={walk} configuration={configuration} pick={pick} setPick={setPick} />
        <ZigBenchReadout configuration={configuration} order={order} walk={walk} pick={pick} />
      </div>
    </LabCard>
  );
}
