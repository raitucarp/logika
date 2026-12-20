"use client";

import { useMemo, useState } from "react";
import { filter, find, fromPairs, map } from "lodash-es";
import type { TreesKonigConfiguration } from "@/data/schema/trees-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { TreeKonig3D } from "./TreeKonig3D";
import { fanVisible, konigVisible, tipAfter } from "./tree-konig-math";
import { childMark, childTag, konigStatus, sequenceText, type KonigMode } from "./tree-konig-status";
import { banyanTones } from "./tree-banyan-paint";
import { LAB_BADGES, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { tree } from "./TreesLabs.styles";
import type { KonigKnot } from "./tree-konig-math";
import { ModeTabs } from "./tree-konig3d-card-parts";

const TREE_KONIG_3D_CARD_FAN_DETAIL = { className: prop.detail({ tone: "breaks" }) } as const;

const increaseSteps = (current: number) => current + 1;

interface TreeKonig3DCardProps {
  readonly configuration: TreesKonigConfiguration;
}

/** Lab 3: walk up an endless, finitely branching banyan by always taking a child with endless descendants. */
export function TreeKonig3DCard({ configuration }: TreeKonig3DCardProps) {
  const [mode, setMode] = useState<KonigMode>("konig");
  const [steps, setSteps] = useState(0);
  const [dead, setDead] = useState<string | null>(null);

  const knots = useMemo(
    () => (mode === "konig" ? konigVisible(steps) : fanVisible(configuration.fanShown)),
    [mode, steps, configuration.fanShown]
  );
  const tip = mode === "konig" ? tipAfter(steps) : "";
  const choices = filter(knots, "isChoice");
  const marks = useMemo(() => {
    const pairKnotWithMark = (knot: KonigKnot): [string, string] => [knot.id, childMark(configuration, knot)];
    return fromPairs(map(filter(knots, "isChoice"), pairKnotWithMark));
  }, [knots, configuration]);
  const tones = useMemo(() => banyanTones(knots, tip, dead), [knots, tip, dead]);
  const status = konigStatus(configuration, { mode, steps, dead, tip, knots });

  const pick = (id: string) => {
    const knot = find(knots, { id });
    if (!knot?.isChoice) return;
    if (mode === "konig" && !Number.isFinite(knot.descendants)) {
      setSteps(increaseSteps);
      setDead(null);
      return;
    }
    setDead(id);
  };
  const chooseMode = (next: KonigMode) => {
    setMode(next);
    setSteps(0);
    setDead(null);
  };

  const stepBadge =
    mode === "konig" ? (
      <span className={LAB_BADGES.solid}>
        {configuration.stepPrefix} {steps}
      </span>
    ) : null;

  const modeNote = mode === "konig" ? configuration.konigNote : configuration.fanNote;
  const stageTag = mode === "konig" ? sequenceText(tip) : null;
  const pathRow =
    mode === "konig" ? (
      <LabelledRow className={tree.pathRow()} label={configuration.pathLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <span className={tree.pathStep()}>{sequenceText(tip)}</span>
      </LabelledRow>
    ) : null;
  const renderChoiceButton = (choice: KonigKnot) => {
    const pickChoice = () => pick(choice.id);
    const choiceClassName = tree.choice({ state: choice.id === dead ? "dead" : "idle" });
    return (
      <button key={choice.id} type={BUTTON_TYPE} onClick={pickChoice} className={choiceClassName}>
        <span className={tree.choiceId()}>{sequenceText(choice.id)}</span>
        <span className={tree.choiceTag({ infinite: !Number.isFinite(choice.descendants) })}>
          {childTag(configuration, choice)}
        </span>
      </button>
    );
  };
  const choiceButtons = map(choices, renderChoiceButton);
  const fanVerdict =
    mode === "fan" ? (
      <RichLine className={TREE_KONIG_3D_CARD_FAN_DETAIL.className} text={configuration.fanVerdict} />
    ) : null;

  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading
          tone={LAB_TONES.primary}
          eyebrow={configuration.eyebrow}
          title={configuration.title}
          hint={configuration.hint}
        />
        {stepBadge}
      </div>

      <ModeTabs chooseMode={chooseMode} mode={mode} configuration={configuration} />
      <RichLine className={prop.note()} text={modeNote} />

      <TreeKonig3D
        knots={knots}
        marks={marks}
        tones={tones}
        hint={configuration.stageHint}
        tag={stageTag}
        onPick={pick}
      />

      {pathRow}
      <div className={tree.choiceRow()}>{choiceButtons}</div>
      <RichLine className={prop.detail({ tone: status.tone })} text={status.text} />
      {fanVerdict}
    </section>
  );
}
