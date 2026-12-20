"use client";

import React from "react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { EquReflPanel, EquSymPanel, EquTransPanel } from "./EquRelationPanels";
import { EquEnumPanel } from "./EquEnumPanel";
import { EquUnionPanel } from "./EquUnionPanel";
import { EquNatPanel } from "./EquNatPanel";
import { useEquTrays } from "./use-equ-trays";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

const EQU_TRAYS_CARD_CLAIM_BOX = { className: equ.texBox({ className: "self-start" }) } as const;

/**
 * Lab 2 · three trays: Id_A, f reversed into f⁻¹, and f chained with g show that ≈ is reflexive, symmetric and
 * transitive; an enumeration of A pushed through f enumerates B; two disjoint trays merge; an endless guest book
 * cleaned of repeats pairs the guests with ℕ.
 */
export function EquTraysCard({ config }: { readonly config: EquTraysConfig }) {
  const bench = useEquTrays(config);
  const tab = find(config.tabs, { id: bench.state.tab }) ?? config.tabs[0];
  const props = { config, bench };
  const panel = match(tab?.id ?? "refl")
    .with("refl", () => <EquReflPanel {...props} />)
    .with("sym", () => <EquSymPanel {...props} />)
    .with("trans", () => <EquTransPanel {...props} />)
    .with("enum", () => <EquEnumPanel {...props} />)
    .with("union", () => <EquUnionPanel {...props} />)
    .with("nat", () => <EquNatPanel {...props} />)
    .exhaustive();

  const tabButtons = map(config.tabs, ({ id, label }) => {
    const chooseTab = () => bench.setTab(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseTab} className={lab.segmentItem({ active: id === tab?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const tabBody = tab ? (
    <div className={equ.layout()}>
      <RichLine className={equ.note()} text={tab.intro} />
      <FormulaBox className={EQU_TRAYS_CARD_CLAIM_BOX.className} tex={tab.claimTex} />
    </div>
  ) : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <div className={LAB_LOOKS.wrappingSegment}>{tabButtons}</div>
      {tabBody}
      {panel}
    </LabCard>
  );
}
