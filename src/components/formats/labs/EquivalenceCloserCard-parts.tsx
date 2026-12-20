"use client";

import React from "react";
import { motion } from "framer-motion";
import { find, size } from "lodash-es";
import type {
  EquivalenceCloserConfiguration,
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
import { EquivalenceKinGraph } from "./EquivalenceKinGraph";
import { EquivalenceClosurePanel } from "./EquivalenceClosurePanel";
import { classIndexOf, type EquivalenceVerdict } from "./equivalence-relation-math";
import { closeBy, equivalenceClosure, type Arrow } from "./equivalence-arrows";
import { fillSlots, relationTex } from "./equivalence-format";
import { classHex } from "./equivalence-palette";
import { useEquivalenceCloser } from "./use-equivalence-closer";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { equivalence } from "./EquivalenceLabs.styles";

const ENTRY_FROM = { opacity: 0, y: 6 };

const ENTRY_TO = { opacity: 1, y: 0 };

const EQUIVALENCE_CLOSER_CARD_CLOSE_ALL_BUTTON = {
  type: BUTTON_TYPE,
  className: lab.toggle({ shape: "pill", active: true }),
} as const;

interface ClosureChecksProps {
  readonly apply: (next: Arrow[]) => void;
  readonly domain: string[];
  readonly relation: Arrow[];
  readonly isEquivalence: boolean;
  readonly configuration: EquivalenceCloserConfiguration;
  readonly added: number | null;
  readonly properties: EquivalencePropertyCopy[];
  readonly report: EquivalenceVerdict[];
  readonly graph: EquivalenceGraphCopy;
  readonly focused: EquivalencePropertyId | null;
  readonly setFocused: React.Dispatch<React.SetStateAction<EquivalencePropertyId | null>>;
}

/** The three properties and the arrows that would repair them. */
export function ClosureChecks({
  apply,
  domain,
  relation,
  isEquivalence,
  configuration,
  added,
  properties,
  report,
  graph,
  focused,
  setFocused,
}: ClosureChecksProps) {
  const closeProperty = (id: EquivalencePropertyId) => apply(closeBy(id, domain, relation));
  const closeAll = () => apply(equivalenceClosure(domain, relation));
  const closeAllButton = !isEquivalence ? (
    <button {...EQUIVALENCE_CLOSER_CARD_CLOSE_ALL_BUTTON} onClick={closeAll}>
      {configuration.closeAllLabel}
    </button>
  ) : null;
  const addedCount = added ?? 0;
  const addedText =
    addedCount > 0 ? fillSlots(configuration.addedNote, { count: addedCount }) : configuration.nothingAddedNote;
  const addedKey = `${added}-${size(relation)}`;
  const addedLine =
    added !== null ? (
      <motion.p key={addedKey} initial={ENTRY_FROM} animate={ENTRY_TO} className={equivalence.graphHint()}>
        <RichMathText text={addedText} />
      </motion.p>
    ) : null;
  const equivalenceNote = isEquivalence ? (
    <RichLine className={equivalence.success()} text={configuration.equivalenceNote} />
  ) : null;
  return (
    <LabelledRow className={equivalence.panel()} label={configuration.checksLabel}>
      <EquivalenceClosurePanel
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
  readonly relation: Arrow[];
  readonly focus: ReturnType<typeof useEquivalenceCloser>["focus"];
  readonly draw: (id: string) => void;
}

/** The houses and the kinships drawn between them. */
export function KinBoard({ classes, graph, houses, selected, relation, focus, draw }: KinBoardProps) {
  const selectedName = find(houses, { id: selected ?? "" })?.name;
  const colorOf = (id: string) => classHex(classes ? classIndexOf(classes, id) : -1);
  const graphHint = selectedName ? `${graph.selectedPrefix} ${selectedName}${graph.selectedSuffix}` : graph.pickHint;
  return (
    <div className={equivalence.graphFrame()}>
      <EquivalenceKinGraph
        houses={houses}
        relation={relation}
        colorOf={colorOf}
        hot={focus.hot}
        ghosts={focus.ghosts}
        selected={selected}
        onNodeClick={draw}
      />
      <p className={equivalence.graphHint()}>{graphHint}</p>
      <LabelledRow
        className={equivalence.relationBox()}
        label={graph.relationLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        {" "}
        <MathTex tex={relationTex(relation)} />
      </LabelledRow>
    </div>
  );
}
