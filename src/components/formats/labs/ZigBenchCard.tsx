"use client";

import React, { useMemo, useState } from "react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { find, map } from "lodash-es";
import type { ZigBenchConfig, ZigOrderId } from "@/data/schema/zigzag-lab";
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
  readonly config: ZigBenchConfig;
  readonly pick: Pan;
  readonly setPick: React.Dispatch<React.SetStateAction<Pan>>;
}

/** The field of pans and the walk through it. */
function FieldBoard({ walk, config, pick, setPick }: FieldBoardProps) {
  return (
    <div className={zig.panel()}>
      <div className={zig.field()}>
        <ZigBenchField
          walk={walk}
          size={config.size}
          pick={pick}
          rowAxis={config.rowAxis}
          columnAxis={config.columnAxis}
          onPick={setPick}
        />
      </div>
      <RichLine className={LAB_LOOKS.smallLabel} text={config.pickHint} />
    </div>
  );
}

interface StepControlsProps {
  readonly play: ReturnType<typeof useZigPlay>;
  readonly config: ZigBenchConfig;
  readonly stepOnce: () => void;
  readonly restartSteps: () => void;
}

/** Play the walk, take one step, or start again. */
function StepControls({ play, config, stepOnce, restartSteps }: StepControlsProps) {
  const playIcon = play.isRunning ? <Pause className={LAB_LOOKS.leadingIcon} /> : <Play className={LAB_LOOKS.leadingIcon} />;
  const playLabel = play.isRunning ? config.pauseLabel : config.playLabel;
  const playButtonClassName = lab.toggle({ active: play.isRunning, outlined: true });
  return (
    <div className={zig.row()}>
      <button type={BUTTON_TYPE} onClick={play.toggle} className={playButtonClassName}>
        {playIcon}
        {playLabel}
      </button>
      <LabAction icon={StepForward} label={config.stepLabel} onClick={stepOnce} disabled={play.steps >= config.maxSteps} />
      <LabAction icon={RotateCcw} label={config.resetLabel} onClick={restartSteps} />
      <span className={LAB_BADGES.selection}>{fillSlots(config.stepsTemplate, { k: play.steps })}</span>
    </div>
  );
}

/** Lab 1 · the raking bench: pick an order, step the rake, and see which pans of the endless field already have a tally number. */
export function ZigBenchCard({ config }: { readonly config: ZigBenchConfig }) {
  const [orderId, setOrderId] = useState<ZigOrderId>(config.start.order);
  const [pick, setPick] = useState<Pan>(config.start.pick);
  const play = useZigPlay(config.maxSteps, config.start.steps);
  const order = find(config.orders, { id: orderId }) ?? config.orders[0];
  const walk = useMemo(() => walkOf(order.id, play.steps), [order.id, play.steps]);

  const choose = (id: ZigOrderId) => {
    setOrderId(id);
    play.setSteps(0);
  };

  const orderButtons = map(config.orders, ({ id, label }) => {
    const chooseOrder = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseOrder} className={lab.toggle({ active: id === order.id })}>
        <RichMathText text={label} />
      </button>
    );
  });

  const stepOnce = () => play.setSteps(play.steps + 1);
  const restartSteps = () => play.setSteps(0);
  const changeSteps = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => play.setSteps(Number(target.value));

  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={zig.row()} label={config.ordersLabel}>
        {orderButtons}
      </LabelledRow>
      <RichLine className={zig.note()} text={order.note} />

      <StepControls play={play} config={config} stepOnce={stepOnce} restartSteps={restartSteps} />
      <input
        {...ZIG_BENCH_CARD_STEP_SLIDER}
        max={config.maxSteps}
        value={play.steps}
        onChange={changeSteps}
        aria-label={fillSlots(config.stepsTemplate, { k: play.steps })}
      />

      <div className={zig.layout()}>
        <FieldBoard walk={walk} config={config} pick={pick} setPick={setPick} />
        <ZigBenchReadout config={config} order={order} walk={walk} pick={pick} />
      </div>
    </LabCard>
  );
}
