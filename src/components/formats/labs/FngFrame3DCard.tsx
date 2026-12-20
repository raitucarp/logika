"use client";

import React, { useMemo, useState } from "react";
import { Lightbulb, LightbulbOff } from "lucide-react";
import { find, fromPairs, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { FngFrameConfig, FngMember } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FngFrame3D } from "./FngFrame3D";
import { checkFunctional, columnCounts, dotKey, fillSlots, toDots, toggleDot, type Dot } from "./fng-graph-math";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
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
    () => ({
      dots: new Set(map(dots, dotKey)),
      isLightOn,
      focus,
      counts: fromPairs(map(columnCounts(domainIds, dots), ({ x, n }) => [x, n])),
    }),
    [dots, isLightOn, focus, domainIds],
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
      <button key={id} type={BUTTON_TYPE} onClick={choosePattern} className={lab.toggle({ active: id === patternId })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const toggleLight = () => setLight((wasLightOn) => !wasLightOn);
  const lightIcon = isLightOn ? <LightbulbOff className={LAB_LOOKS.leadingIcon} /> : <Lightbulb className={LAB_LOOKS.leadingIcon} />;
  const lightLabel = isLightOn ? config.lightOffLabel : config.lightOnLabel;
  const patternNote = pattern ? <RichLine className={fng.note()} text={pattern.note} /> : null;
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
  const lightNote = isLightOn ? <RichLine className={fng.note()} text={config.lightNote} /> : null;
  const lightButtonClassName = lab.toggle({ active: isLightOn, outlined: true });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={fng.row()} label={config.patternsLabel}>
        {patternButtons}
        <button type={BUTTON_TYPE} onClick={toggleLight} className={lightButtonClassName}>
          {lightIcon}
          {lightLabel}
        </button>
      </LabelledRow>
      {patternNote}

      <FngFrame3D domain={domain} codomain={codomain} view={view} hint={config.stageHint} tag={pickedTag} onPick={pick} />

      <LabelledRow className={LAB_STACKS.regular} label={config.columnsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={fng.columnList()}>{columnChips}</div>
        <RichLine className={verdictClassName} text={verdict} />
        {lightNote}
      </LabelledRow>
    </LabCard>
  );
}
