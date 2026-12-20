"use client";

import React, { useCallback, useState } from "react";
import { constant, isEqual as sameItems, shuffle, uniq, without } from "lodash-es";
import { match } from "ts-pattern";
import type { ExtensionLabConfiguration, LabChallengeConfiguration } from "@/data/topic-schema";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { Extensionality3DVessels } from "./Extensionality3DVessels";
import { ExtensionVesselCard } from "./ExtensionVesselCard";
import { ExtensionSieveCard } from "./ExtensionSieveCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { useBriefFlash } from "./use-brief-flash";
import { lab } from "./lab.styles";
import { EXTENSIONALITY_LABS, EqualityVerdict } from "./ExtensionalityLabs-parts";
import type { ExtensionLabItem } from "@/data/schema/interactive-items";

type ModeOption = "number" | "spice";

type Vessel = "A" | "B";

const shuffleMembers = (array: string[]) => shuffle(array);

interface ExtensionalityLabsProps {
  readonly configuration?: ExtensionLabConfiguration;
  readonly challenge?: LabChallengeConfiguration;
}

export function ExtensionalityLabs({ configuration, challenge }: ExtensionalityLabsProps) {
  const [labelMode, setLabelMode] = useState<"spice" | "number">("spice");
  const [firstList, setFirstList] = useState<string[]>(["1", "2", "3"]);
  const [secondList, setSecondList] = useState<string[]>(["3", "1", "2", "1"]);
  const { isFlashing, flash } = useBriefFlash(1400);

  const getName = useCallback(
    (id: string) => {
      const isRequestedItem = (item: ExtensionLabItem) => item.id === id;
      const found = configuration?.items.find(isRequestedItem);
      if (!found) return id;
      return labelMode === "spice" ? found.spice : found.label;
    },
    [configuration, labelMode]
  );

  if (!configuration) return null;

  const firstSet = uniq(firstList).sort();
  const secondSet = uniq(secondList).sort();
  const isEqual = sameItems(firstSet, secondSet);

  const setterFor = (which: Vessel) =>
    match(which).with("A", constant(setFirstList)).with("B", constant(setSecondList)).exhaustive();

  function toggleItem(which: Vessel, id: string) {
    const toggleMembership = (previous: string[]) =>
      previous.includes(id) ? without(previous, id) : [...previous, id];
    setterFor(which)(toggleMembership);
  }

  function addDuplicate(which: Vessel) {
    const target = which === "A" ? firstList : secondList;
    if (target.length === 0) return;
    const appendFirstItem = (previous: string[]) => [...previous, target[0]];
    setterFor(which)(appendFirstItem);
    flash();
  }

  function shuffleList(which: Vessel) {
    setterFor(which)(shuffleMembers);
  }
  const renderModeButton = (modeOption: ModeOption) => {
    const chooseLabelMode = () => setLabelMode(modeOption);
    return (
      <button
        key={modeOption}
        type={BUTTON_TYPE}
        onClick={chooseLabelMode}
        className={lab.segmentItem({ active: labelMode === modeOption })}
      >
        {configuration.modeLabels[modeOption]}
      </button>
    );
  };

  const modeButtons = (["spice", "number"] as const).map(renderModeButton);
  const renderVesselCard = (vessel: Vessel) => {
    const list = vessel === "A" ? firstList : secondList;
    const unique = vessel === "A" ? firstSet : secondSet;
    const shuffleVessel = () => shuffleList(vessel);
    const duplicateItem = () => addDuplicate(vessel);
    const emptyVessel = () => setterFor(vessel)([]);
    const toggleVesselItem = (id: string) => toggleItem(vessel, id);
    return (
      <ExtensionVesselCard
        key={vessel}
        which={vessel}
        list={list}
        unique={unique}
        isEqual={isEqual}
        labelMode={labelMode}
        configuration={configuration}
        getName={getName}
        onShuffle={shuffleVessel}
        onDuplicate={duplicateItem}
        onClear={emptyVessel}
        onToggleItem={toggleVesselItem}
      />
    );
  };

  const vesselCards = (["A", "B"] as const).map(renderVesselCard);
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <section {...EXTENSIONALITY_LABS.card}>
        <div className={lab.headerRow()}>
          <div>
            <span className={lab.eyebrow()}>{configuration.vesselEyebrow}</span>
            <h2 className={lab.title()}>{configuration.vesselTitle}</h2>
          </div>

          <div className={lab.segment()}>{modeButtons}</div>
        </div>

        <Extensionality3DVessels
          firstMembers={firstSet}
          secondMembers={secondSet}
          getName={getName}
          vesselPrefix={configuration.vesselPrefix}
          caption={configuration.vesselCaption}
        />

        <EqualityVerdict
          isEqual={isEqual}
          configuration={configuration}
          isFlashing={isFlashing}
          getName={getName}
          firstSet={firstSet}
          secondSet={secondSet}
        />

        <div {...EXTENSIONALITY_LABS.vesselGrid}>{vesselCards}</div>
      </section>

      <ExtensionSieveCard sieve={configuration.sieve} />
      {challengeCard}
    </div>
  );
}
