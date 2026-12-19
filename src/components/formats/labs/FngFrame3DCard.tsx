"use client";

import React, { useMemo, useState } from "react";
import { Lightbulb, LightbulbOff } from "lucide-react";
import { find, fromPairs, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { FngFrameConfig, FngMember } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FngFrame3D } from "./FngFrame3D";
import { checkFunctional, columnCounts, dotKey, fillSlots, toDots, toggleDot, type Dot } from "./fng-graph-math";
import { lab } from "./lab.styles";
import { fng } from "./FunctionGraphsLabs.styles";

interface FngFrame3DCardProps {
  readonly config: FngFrameConfig;
  readonly domain: FngMember[];
  readonly codomain: FngMember[];
}

const countTone = (n: number) =>
  match(n)
    .with(0, () => "none" as const)
    .with(1, () => "one" as const)
    .otherwise(() => "many" as const);

/** Lab 3 · the batik frame in 3D: wax dots by canting, then hold the cloth against the lamp to count each column. */
export function FngFrame3DCard({ config, domain, codomain }: FngFrame3DCardProps) {
  const [patternId, setPatternId] = useState(config.patterns[0]?.id ?? "");
  const [dots, setDots] = useState<Dot[]>(() => toDots(config.patterns[0]?.dots ?? []));
  const [isLightOn, setLight] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);

  const domainIds = useMemo(() => map(domain, "id"), [domain]);
  const rowIds = useMemo(() => map(codomain, "id"), [codomain]);
  const counts = columnCounts(domainIds, dots);
  const check = checkFunctional(domainIds, rowIds, dots);
  const view = useMemo(
    () => ({ dots: new Set(map(dots, dotKey)), isLightOn, focus, counts: fromPairs(map(columnCounts(domainIds, dots), ({ x, n }) => [x, n])) }),
    [dots, isLightOn, focus, domainIds]
  );
  const pattern = find(config.patterns, { id: patternId });
  const tagOf = (n: number) => ({ none: config.noneTag, one: config.oneTag, many: config.manyTag })[countTone(n)];

  const verdict = match({ isLightOn, isOk: check.isFunction })
    .with({ isLightOn: false }, () => config.darkNote)
    .with({ isOk: true }, () => config.verdictYes)
    .otherwise(() => config.verdictNo);

  const choose = (id: string) => {
    setPatternId(id);
    setDots(toDots(find(config.patterns, { id })?.dots ?? []));
    setFocus(null);
  };
  const pick = (key: string) => {
    const [x, y] = split(key, ">");
    setDots((d) => toggleDot(d, x, y));
    setFocus(key);
  };

  const patternButtons = map(config.patterns, ({ id, label }) => {
    const choosePattern = () => choose(id);
    return (
      <button key={id} type="button" onClick={choosePattern} className={lab.toggle({ active: id === patternId })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const toggleLight = () => setLight((wasLightOn) => !wasLightOn);
  const lightIcon = isLightOn ? <LightbulbOff className="mr-1 inline h-3.5 w-3.5" /> : <Lightbulb className="mr-1 inline h-3.5 w-3.5" />;
  const lightLabel = isLightOn ? config.lightOffLabel : config.lightOnLabel;
  const patternNote = pattern ? <p className={fng.note()}><RichMathText text={pattern.note} /></p> : null;
  const pickedTag = focus ? `${config.pickedPrefix} ⟨${split(focus, ">").join(", ")}⟩` : null;
  const columnChips = map(counts, ({ x, n }) => {
    const chipClassName = fng.columnChip({ tone: isLightOn ? countTone(n) : "idle" });
    const countTag = isLightOn ? <span className={fng.columnTag()}>{tagOf(n)}</span> : null;
    return (
      <div key={x} className={chipClassName}>
        <RichMathText text={fillSlots(config.columnTemplate, { x, name: find(domain, { id: x })?.name ?? x, n: String(n) })} />
        {countTag}
      </div>
    );
  });
  const verdictClassName = isLightOn ? fng.verdict({ ok: check.isFunction }) : fng.note();
  const lightNote = isLightOn ? <p className={fng.note()}><RichMathText text={config.lightNote} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={fng.row()}>
        <span className={lab.label()}>{config.patternsLabel}</span>
        {patternButtons}
        <button type="button" onClick={toggleLight} className={lab.toggle({ active: isLightOn, outlined: true })}>
          {lightIcon}
          {lightLabel}
        </button>
      </div>
      {patternNote}

      <FngFrame3D
        domain={domain}
        codomain={codomain}
        view={view}
        hint={config.stageHint}
        tag={pickedTag}
        onPick={pick}
      />

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.columnsLabel}</span>
        <div className={fng.columnList()}>
          {columnChips}
        </div>
        <p className={verdictClassName}>
          <RichMathText text={verdict} />
        </p>
        {lightNote}
      </div>
    </section>
  );
}
