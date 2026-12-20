"use client";

import React, { useCallback, useState } from "react";
import { isEqual as sameItems, shuffle, uniq, without } from "lodash-es";
import { match } from "ts-pattern";
import type { ExtLabConfig, LabChallengeConfig } from "@/data/topic-schema";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { Extensionality3DVessels } from "./Extensionality3DVessels";
import { ExtVesselCard } from "./ExtVesselCard";
import { ExtSieveCard } from "./ExtSieveCard";
import { LabChallengeCard } from "./LabChallengeCard";
import { useBriefFlash } from "./use-brief-flash";
import { lab } from "./lab.styles";
import { EXTENSIONALITY_LABS, EqualityVerdict } from "./ExtensionalityLabs-parts";

export function ExtensionalityLabs({ config, challenge }: { readonly config?: ExtLabConfig; readonly challenge?: LabChallengeConfig }) {
  const [labelMode, setLabelMode] = useState<"spice" | "number">("spice");
  const [listA, setListA] = useState<string[]>(["1", "2", "3"]);
  const [listB, setListB] = useState<string[]>(["3", "1", "2", "1"]);
  const { isFlashing, flash } = useBriefFlash(1400);

  const getName = useCallback(
    (id: string) => {
      const found = config?.items.find((i) => i.id === id);
      if (!found) return id;
      return labelMode === "spice" ? found.spice : found.label;
    },
    [config, labelMode],
  );

  if (!config) return null;

  const setA = uniq(listA).sort();
  const setB = uniq(listB).sort();
  const isEqual = sameItems(setA, setB);

  const setterFor = (which: "A" | "B") =>
    match(which)
      .with("A", () => setListA)
      .with("B", () => setListB)
      .exhaustive();

  function toggleItem(which: "A" | "B", id: string) {
    setterFor(which)((prev) => (prev.includes(id) ? without(prev, id) : [...prev, id]));
  }

  function addDuplicate(which: "A" | "B") {
    const target = which === "A" ? listA : listB;
    if (target.length === 0) return;
    setterFor(which)((prev) => [...prev, target[0]]);
    flash();
  }

  function shuffleList(which: "A" | "B") {
    setterFor(which)((arr) => shuffle(arr));
  }

  const modeButtons = (["spice", "number"] as const).map((m) => {
    const chooseLabelMode = () => setLabelMode(m);
    return (
      <button key={m} type={BUTTON_TYPE} onClick={chooseLabelMode} className={lab.segmentItem({ active: labelMode === m })}>
        {config.modeLabels[m]}
      </button>
    );
  });

  const vesselCards = (["A", "B"] as const).map((w) => {
    const list = w === "A" ? listA : listB;
    const unique = w === "A" ? setA : setB;
    const shuffleVessel = () => shuffleList(w);
    const duplicateItem = () => addDuplicate(w);
    const emptyVessel = () => setterFor(w)([]);
    const toggleVesselItem = (id: string) => toggleItem(w, id);
    return (
      <ExtVesselCard
        key={w}
        which={w}
        list={list}
        unique={unique}
        isEqual={isEqual}
        labelMode={labelMode}
        config={config}
        getName={getName}
        onShuffle={shuffleVessel}
        onDuplicate={duplicateItem}
        onClear={emptyVessel}
        onToggleItem={toggleVesselItem}
      />
    );
  });
  const challengeCard = challenge ? <LabChallengeCard {...challenge} /> : null;
  return (
    <div className={lab.stack()}>
      <section {...EXTENSIONALITY_LABS.card}>
        <div className={lab.headerRow()}>
          <div>
            <span className={lab.eyebrow()}>{config.vesselEyebrow}</span>
            <h2 className={lab.title()}>{config.vesselTitle}</h2>
          </div>

          <div className={lab.segment()}>{modeButtons}</div>
        </div>

        <Extensionality3DVessels
          uniqueA={setA}
          uniqueB={setB}
          getName={getName}
          vesselPrefix={config.vesselPrefix}
          caption={config.vesselCaption}
        />

        <EqualityVerdict isEqual={isEqual} config={config} isFlashing={isFlashing} getName={getName} setA={setA} setB={setB} />

        <div {...EXTENSIONALITY_LABS.vesselGrid}>{vesselCards}</div>
      </section>

      <ExtSieveCard sieve={config.sieve} />
      {challengeCard}
    </div>
  );
}
