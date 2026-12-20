"use client";

import React from "react";
import { motion } from "framer-motion";
import { find, size } from "lodash-es";
import type {
  EquivalenceCloserConfig,
  EquivalenceGraphCopy,
  EquivalenceHouse,
  EquivalencePropertyCopy,
  EquivalencePropertyId,
} from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EqvKinGraph } from "./EqvKinGraph";
import { EqvClosurePanel } from "./EqvClosurePanel";
import { classIndexOf, closeBy, equivalenceClosure, type Arrow, type EqvVerdict } from "./eqv-relation-math";
import { fillSlots, relationTex } from "./eqv-format";
import { classHex } from "./eqv-palette";
import { useEqvCloser } from "./use-eqv-closer";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

const ENTRY_FROM = { opacity: 0, y: 6 };

const ENTRY_TO = { opacity: 1, y: 0 };

const EQV_CLOSER_CARD_CLOSE_ALL_BUTTON = { type: BUTTON_TYPE, className: lab.toggle({ shape: "pill", active: true }) } as const;

interface ClosureChecksProps {
  readonly apply: (next: Arrow[]) => void;
  readonly domain: string[];
  readonly rel: Arrow[];
  readonly isEqv: boolean;
  readonly config: EquivalenceCloserConfig;
  readonly added: number | null;
  readonly properties: EquivalencePropertyCopy[];
  readonly report: EqvVerdict[];
  readonly graph: EquivalenceGraphCopy;
  readonly focused: EquivalencePropertyId | null;
  readonly setFocused: React.Dispatch<React.SetStateAction<EquivalencePropertyId | null>>;
}

/** The three properties and the arrows that would repair them. */
export function ClosureChecks({
  apply,
  domain,
  rel,
  isEqv,
  config,
  added,
  properties,
  report,
  graph,
  focused,
  setFocused,
}: ClosureChecksProps) {
  const closeProperty = (id: EquivalencePropertyId) => apply(closeBy(id, domain, rel));
  const closeAll = () => apply(equivalenceClosure(domain, rel));
  const closeAllButton = !isEqv ? (
    <button {...EQV_CLOSER_CARD_CLOSE_ALL_BUTTON} onClick={closeAll}>
      {config.closeAllLabel}
    </button>
  ) : null;
  const addedCount = added ?? 0;
  const addedText = addedCount > 0 ? fillSlots(config.addedNote, { count: addedCount }) : config.nothingAddedNote;
  const addedKey = `${added}-${size(rel)}`;
  const addedLine =
    added !== null ? (
      <motion.p key={addedKey} initial={ENTRY_FROM} animate={ENTRY_TO} className={eqv.graphHint()}>
        <RichMathText text={addedText} />
      </motion.p>
    ) : null;
  const equivalenceNote = isEqv ? <RichLine className={eqv.success()} text={config.equivalenceNote} /> : null;
  return (
    <LabelledRow className={eqv.panel()} label={config.checksLabel}>
      <EqvClosurePanel
        properties={properties}
        verdicts={report}
        copy={graph}
        focused={focused}
        onFocus={setFocused}
        onClose={closeProperty}
      />
      {closeAllButton}
      {addedLine}
      {equivalenceNote}
    </LabelledRow>
  );
}

interface KinBoardProps {
  readonly classes: string[][] | null;
  readonly graph: EquivalenceGraphCopy;
  readonly houses: EquivalenceHouse[];
  readonly selected: string | null;
  readonly rel: Arrow[];
  readonly focus: ReturnType<typeof useEqvCloser>["focus"];
  readonly draw: (id: string) => void;
}

/** The houses and the kinships drawn between them. */
export function KinBoard({ classes, graph, houses, selected, rel, focus, draw }: KinBoardProps) {
  const selectedName = find(houses, { id: selected ?? "" })?.name;
  const colorOf = (id: string) => classHex(classes ? classIndexOf(classes, id) : -1);
  const graphHint = selectedName ? `${graph.selectedPrefix} ${selectedName}${graph.selectedSuffix}` : graph.pickHint;
  return (
    <div className={eqv.graphFrame()}>
      <EqvKinGraph
        houses={houses}
        rel={rel}
        colorOf={colorOf}
        hot={focus.hot}
        ghosts={focus.ghosts}
        selected={selected}
        onNodeClick={draw}
      />
      <p className={eqv.graphHint()}>{graphHint}</p>
      <LabelledRow className={eqv.relationBox()} label={graph.relationLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        {" "}
        <MathTex tex={relationTex(rel)} />
      </LabelledRow>
    </div>
  );
}
