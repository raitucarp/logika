"use client";

import { useMemo, useState } from "react";
import { PiLightbulbFilamentBold, PiLightbulbBold } from "react-icons/pi";
import { constant, find, fromPairs, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionGraphClothPreset } from "@/data/schema/function-graphs-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionGraphFrame3D } from "./FunctionGraphFrame3D";
import { checkFunctional, columnCounts, fillSlots } from "./function-graph-graph-math";
import { dotKey, toDots, toggleDot, type Dot } from "./function-graph-dots";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { functionGraph } from "./FunctionGraphsLabs.styles";
import type { FunctionGraphFrame3DCardProps, PairColumnWithCountInput } from "./function-graph-frame3d-card-types";

const whenZero = () => "none" as const;
const whenOne = () => "one" as const;
const otherwiseMany = () => "many" as const;

const countTone = (dotCount: number) => match(dotCount).with(0, whenZero).with(1, whenOne).otherwise(otherwiseMany);

const pairColumnWithCount = ({ x, dotCount }: PairColumnWithCountInput): [string, number] => [x, dotCount];
const toggleLightForToggleLight = (wasLightOn: boolean) => !wasLightOn;

/** Lab 3 · the batik frame in 3D: wax dots by canting, then hold the cloth against the lamp to count each column. */
export function FunctionGraphFrame3DCard({ configuration, domain, codomain }: FunctionGraphFrame3DCardProps) {
  const [patternId, setPatternId] = useState(configuration.patterns[0]?.id ?? "");
  const createInitialDots = () => toDots(configuration.patterns[0]?.dots ?? []);
  const [dots, setDots] = useState<Dot[]>(createInitialDots);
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
      counts: fromPairs(map(columnCounts(domainIds, dots), pairColumnWithCount)),
    }),
    [dots, isLightOn, focus, domainIds]
  );
  const pattern = find(configuration.patterns, { id: patternId });
  const tagOf = (dotCount: number) =>
    ({ none: configuration.noneTag, one: configuration.oneTag, many: configuration.manyTag })[countTone(dotCount)];

  const verdict = match({ isLightOn, isOk: check.isFunction })
    .with({ isLightOn: false }, constant(configuration.darkNote))
    .with({ isOk: true }, constant(configuration.verdictYes))
    .otherwise(constant(configuration.verdictNo));

  const choose = (id: string) => {
    setPatternId(id);
    setDots(toDots(find(configuration.patterns, { id })?.dots ?? []));
    setFocus(null);
  };
  const pick = (key: string) => {
    const [x, y] = split(key, ">");
    const updateDots = (current: Dot[]) => toggleDot(current, x, y);
    setDots(updateDots);
    setFocus(key);
  };
  const renderPatternButton = ({ id, label }: FunctionGraphClothPreset) => {
    const choosePattern = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePattern} className={lab.toggle({ active: id === patternId })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const patternButtons = map(configuration.patterns, renderPatternButton);
  const toggleLight = () => setLight(toggleLightForToggleLight);
  const lightIcon = isLightOn ? (
    <PiLightbulbBold className={LAB_LOOKS.leadingIcon} />
  ) : (
    <PiLightbulbFilamentBold className={LAB_LOOKS.leadingIcon} />
  );
  const lightLabel = isLightOn ? configuration.lightOffLabel : configuration.lightOnLabel;
  const patternNote = pattern ? <RichLine className={functionGraph.note()} text={pattern.note} /> : null;
  const pickedTag = focus ? `${configuration.pickedPrefix} ⟨${split(focus, ">").join(", ")}⟩` : null;
  const renderColumnChip = ({ x, dotCount }: PairColumnWithCountInput) => {
    const chipClassName = functionGraph.columnChip({ tone: isLightOn ? countTone(dotCount) : "idle" });
    const countTag = isLightOn ? <span className={functionGraph.columnTag()}>{tagOf(dotCount)}</span> : null;
    return (
      <div key={x} className={chipClassName}>
        <RichMathText
          text={fillSlots(configuration.columnTemplate, {
            x,
            name: find(domain, { id: x })?.name ?? x,
            n: String(dotCount),
          })}
        />
        {countTag}
      </div>
    );
  };
  const columnChips = map(counts, renderColumnChip);
  const verdictClassName = isLightOn ? functionGraph.verdict({ ok: check.isFunction }) : functionGraph.note();
  const lightNote = isLightOn ? <RichLine className={functionGraph.note()} text={configuration.lightNote} /> : null;
  const lightButtonClassName = lab.toggle({ active: isLightOn, outlined: true });
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={functionGraph.row()} label={configuration.patternsLabel}>
        {patternButtons}
        <button type={BUTTON_TYPE} onClick={toggleLight} className={lightButtonClassName}>
          {lightIcon}
          {lightLabel}
        </button>
      </LabelledRow>
      {patternNote}

      <FunctionGraphFrame3D
        domain={domain}
        codomain={codomain}
        view={view}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={pick}
      />

      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.columnsLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={functionGraph.columnList()}>{columnChips}</div>
        <RichLine className={verdictClassName} text={verdict} />
        {lightNote}
      </LabelledRow>
    </LabCard>
  );
}
