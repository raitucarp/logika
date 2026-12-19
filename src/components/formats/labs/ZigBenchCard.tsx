"use client";

import React, { useMemo, useState } from "react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { find, map } from "lodash-es";
import type { ZigBenchConfig, ZigOrderId } from "@/data/schema/zigzag-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { ZigBenchField } from "./ZigBenchField";
import { ZigBenchReadout } from "./ZigBenchReadout";
import { useZigPlay } from "./use-zig-play";
import { fillSlots, walkOf, type Pan } from "./zig-math";
import { lab } from "./lab.styles";
import { zig } from "./ZigzagLabs.styles";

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
      <button key={id} type="button" onClick={chooseOrder} className={lab.toggle({ active: id === order.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const playIcon = play.isRunning ? <Pause className="mr-1 inline h-3.5 w-3.5" /> : <Play className="mr-1 inline h-3.5 w-3.5" />;
  const playLabel = play.isRunning ? config.pauseLabel : config.playLabel;
  const stepOnce = () => play.setSteps(play.steps + 1);
  const restartSteps = () => play.setSteps(0);
  const changeSteps = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => play.setSteps(Number(target.value));
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={zig.row()}>
        <span className={lab.label()}>{config.ordersLabel}</span>
        {orderButtons}
      </div>
      <p className={zig.note()}><RichMathText text={order.note} /></p>

      <div className={zig.row()}>
        <button type="button" onClick={play.toggle} className={lab.toggle({ active: play.isRunning, outlined: true })}>
          {playIcon}
          {playLabel}
        </button>
        <button type="button" onClick={stepOnce} disabled={play.steps >= config.maxSteps} className={lab.toggle({ outlined: true })}>
          <StepForward className="mr-1 inline h-3.5 w-3.5" />{config.stepLabel}
        </button>
        <button type="button" onClick={restartSteps} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
        <span className={lab.badge({ tone: "selection" })}>{fillSlots(config.stepsTemplate, { k: play.steps })}</span>
      </div>
      <input
        type="range"
        min={0}
        max={config.maxSteps}
        value={play.steps}
        onChange={changeSteps}
        className={zig.slider()}
        aria-label={fillSlots(config.stepsTemplate, { k: play.steps })}
      />

      <div className={zig.layout()}>
        <div className={zig.panel()}>
          <div className={zig.field()}>
            <ZigBenchField walk={walk} size={config.size} pick={pick} rowAxis={config.rowAxis} columnAxis={config.columnAxis} onPick={setPick} />
          </div>
          <p className={lab.label({ size: "xs" })}><RichMathText text={config.pickHint} /></p>
        </div>
        <ZigBenchReadout config={config} order={order} walk={walk} pick={pick} />
      </div>
    </section>
  );
}
