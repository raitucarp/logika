"use client";

import React from "react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { EquinumerosityTraysConfiguration } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { EquinumerosityReflexivePanel, EquinumerositySymmetricPanel } from "./EquinumerosityRelationPanels";
import { EquinumerosityTransitivePanel } from "./EquinumerosityTransitivePanel";
import { EquinumerosityEnumPanel } from "./EquinumerosityEnumPanel";
import { EquinumerosityUnionPanel } from "./EquinumerosityUnionPanel";
import { EquinumerosityNatPanel } from "./EquinumerosityNatPanel";
import { useEquinumerosityTrays } from "./use-equinumerosity-trays";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import type { EquinumerosityTabWords } from "@/data/schema/equinumerosity-lab-trays";

const EQUINUMEROSITY_TRAYS_CARD_CLAIM_BOX = { className: equinumerosity.texBox({ className: "self-start" }) } as const;

interface EquinumerosityTraysCardProps {
  readonly configuration: EquinumerosityTraysConfiguration;
}

/**
 * Lab 2 · three trays: Id_A, f reversed into f⁻¹, and f chained with g show that ≈ is reflexive, symmetric and
 * transitive; an enumeration of A pushed through f enumerates B; two disjoint trays merge; an endless guest book
 * cleaned of repeats pairs the guests with ℕ.
 */
export function EquinumerosityTraysCard({ configuration }: EquinumerosityTraysCardProps) {
  const bench = useEquinumerosityTrays(configuration);
  const tab = find(configuration.tabs, { id: bench.state.tab }) ?? configuration.tabs[0];
  const props = { configuration, bench };
  const whenReflexive = () => <EquinumerosityReflexivePanel {...props} />;
  const whenSymmetric = () => <EquinumerositySymmetricPanel {...props} />;
  const whenTransitive = () => <EquinumerosityTransitivePanel {...props} />;
  const whenEnum = () => <EquinumerosityEnumPanel {...props} />;
  const whenUnion = () => <EquinumerosityUnionPanel {...props} />;
  const whenNat = () => <EquinumerosityNatPanel {...props} />;
  const panel = match(tab?.id ?? "refl")
    .with("refl", whenReflexive)
    .with("sym", whenSymmetric)
    .with("trans", whenTransitive)
    .with("enum", whenEnum)
    .with("union", whenUnion)
    .with("nat", whenNat)
    .exhaustive();
  const renderTabButton = ({ id, label }: EquinumerosityTabWords) => {
    const chooseTab = () => bench.setTab(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseTab} className={lab.segmentItem({ active: id === tab?.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const tabButtons = map(configuration.tabs, renderTabButton);
  const tabBody = tab ? (
    <div className={equinumerosity.layout()}>
      <RichLine className={equinumerosity.note()} text={tab.intro} />
      <FormulaBox className={EQUINUMEROSITY_TRAYS_CARD_CLAIM_BOX.className} tex={tab.claimTex} />
    </div>
  ) : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={LAB_LOOKS.wrappingSegment}>{tabButtons}</div>
      {tabBody}
      {panel}
    </LabCard>
  );
}
