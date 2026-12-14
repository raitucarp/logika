"use client";

import React, { useMemo, useState } from "react";
import { compact, find, join, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { FnkNatConfig, FnkNatFunctionId } from "@/data/schema/function-kinds-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FnkNaturalStrip } from "./FnkNaturalStrip";
import { natWindow, type NatValue } from "./fnk-nat-math";
import { fill } from "./fnk-kind-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnk } from "./FunctionKindsLabs.styles";

/** What the lesson can say about one value: who reaches it, from inside or outside the window, or nobody. */
const valueLine = (config: FnkNatConfig, v: NatValue) => {
  const slots = { y: v.y, xs: join(v.preimage.xs, ", ") };
  return match(v)
    .with({ preimage: { all: true } }, () => fill(config.hitAllTemplate, slots))
    .with({ status: "miss" }, () => fill(config.missTemplate, slots))
    .with({ status: "outside" }, () => fill(config.hitOutsideTemplate, slots))
    .otherwise(() => fill(config.hitTemplate, slots));
};

/** Lab 2: the four functions on ℕ of the lesson, seen through a finite window of arguments and values. */
export function FnkNaturalCard({ config }: { config: FnkNatConfig }) {
  const [fnId, setFnId] = useState<FnkNatFunctionId>(config.functions[0]?.id ?? "constant");
  const [n, setN] = useState(config.windowStart);
  const [picked, setPicked] = useState<number | null>(null);
  const fn = find(config.functions, { id: fnId }) ?? config.functions[0];
  const win = useMemo(() => natWindow(fn.id, n), [fn.id, n]);
  const pickedValue = picked === null ? undefined : win.values[picked];

  const windowLines = compact([
    win.miss ? fill(config.windowMissNote, { y: win.miss.y }) : null,
    win.collide ? fill(config.windowCollideNote, { x: win.collide.inWindow[0], x2: win.collide.inWindow[1], y: win.collide.y }) : null,
  ]);
  const legend = [
    { tone: "hit" as const, label: config.legendHit },
    { tone: "outside" as const, label: config.legendOutside },
    { tone: "miss" as const, label: config.legendMiss },
    { tone: "collide" as const, label: config.legendCollide },
  ];

  const choose = (id: FnkNatFunctionId) => {
    setFnId(id);
    setPicked(null);
  };
  const resize = (size: number) => {
    setN(size);
    setPicked(null);
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.functionsLabel}</span>
        {map(config.functions, (f) => (
          <button key={f.id} type="button" onClick={() => choose(f.id)} className={lab.toggle({ active: f.id === fn.id, shape: "pill" })}>
            <RichMathText text={f.label} />
          </button>
        ))}
      </div>
      <div className={fnk.texBox()}><MathTex tex={fn.tex} display /></div>
      <p className={prop.note()}><RichMathText text={fn.note} /></p>

      <div className={prop.row({ tight: true })}>
        <span className={lab.label()}>{config.windowLabel}</span>
        {map(range(config.windowMin, config.windowMax + 1), (size) => (
          <button key={size} type="button" onClick={() => resize(size)} className={lab.toggle({ active: size === n, shape: "circle" })}>
            {size}
          </button>
        ))}
      </div>

      <div className={prop.graphFrame()}>
        <FnkNaturalStrip win={win} inputsLabel={config.inputsLabel} valuesLabel={config.valuesLabel} picked={picked} onPick={(y) => setPicked(picked === y ? null : y)} />
        <div className={fnk.legend()}>
          {map(legend, (l) => (
            <span key={l.tone} className={fnk.legendItem()}><span className={fnk.legendDot({ tone: l.tone })} />{l.label}</span>
          ))}
        </div>
        <p className={prop.graphHint()}>
          <RichMathText text={pickedValue ? valueLine(config, pickedValue) : config.pickValueHint} />
        </p>
      </div>

      <div className={prop.layout()}>
        <div className={prop.detail({ tone: "idle" })}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.windowVerdictLabel}</span>
          {windowLines.length === 0
            ? <p><RichMathText text={config.windowCleanNote} /></p>
            : map(windowLines, (line) => <p key={line}><RichMathText text={line} /></p>)}
        </div>
        <div className={prop.detail({ tone: "holds" })}>
          <span className={lab.label({ size: "xs", caps: true })}>{config.generalLabel}</span>
          <p><RichMathText text={fn.verdict} /></p>
        </div>
      </div>
    </section>
  );
}
