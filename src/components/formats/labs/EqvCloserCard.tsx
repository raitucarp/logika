"use client";

import React from "react";
import { motion } from "framer-motion";
import { find, map, size } from "lodash-es";
import type {
  EquivalenceClassCopy,
  EquivalenceCloserConfig,
  EquivalenceGraphCopy,
  EquivalenceHouse,
  EquivalencePropertyCopy,
  EquivalencePropertyId,
} from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EqvKinGraph } from "./EqvKinGraph";
import { EqvClosurePanel } from "./EqvClosurePanel";
import { EqvClassList } from "./EqvClassList";
import { classIndexOf, closeBy, equivalenceClosure } from "./eqv-relation-math";
import { fillSlots, relationTex } from "./eqv-format";
import { classHex } from "./eqv-palette";
import { useEqvCloser } from "./use-eqv-closer";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvCloserCardProps {
  readonly config: EquivalenceCloserConfig;
  readonly houses: EquivalenceHouse[];
  readonly properties: EquivalencePropertyCopy[];
  readonly graph: EquivalenceGraphCopy;
  readonly classCopy: EquivalenceClassCopy;
}

const ENTRY_FROM = { opacity: 0, y: 6 };
const ENTRY_TO = { opacity: 1, y: 0 };

/** Lab 1: draw kin links between houses, let the lab close them, and watch the kin groups appear. */
export function EqvCloserCard({ config, houses, properties, graph, classCopy }: EqvCloserCardProps) {
  const { rel, selected, presetId, focused, setFocused, added, report, isEqv, classes, focus, apply, loadPreset, clear, draw, domain } =
    useEqvCloser(config, houses);
  const preset = find(config.presets, { id: presetId ?? "" });
  const selectedName = find(houses, { id: selected ?? "" })?.name;
  const colorOf = (id: string) => classHex(classes ? classIndexOf(classes, id) : -1);

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => loadPreset(id);
    return (
      <button key={id} type="button" onClick={loadThisPreset} className={lab.toggle({ active: presetId === id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <p className={eqv.note()}><RichMathText text={preset.note} /></p> : null;
  const graphHint = selectedName ? `${graph.selectedPrefix} ${selectedName}${graph.selectedSuffix}` : graph.pickHint;
  const closeProperty = (id: EquivalencePropertyId) => apply(closeBy(id, domain, rel));
  const closeAll = () => apply(equivalenceClosure(domain, rel));
  const closeAllButton = !isEqv ? (
    <button type="button" onClick={closeAll} className={lab.toggle({ shape: "pill", active: true })}>
      {config.closeAllLabel}
    </button>
  ) : null;
  const addedCount = added ?? 0;
  const addedText = addedCount > 0 ? fillSlots(config.addedNote, { count: addedCount }) : config.nothingAddedNote;
  const addedLine = added !== null ? (
    <motion.p key={`${added}-${size(rel)}`} initial={ENTRY_FROM} animate={ENTRY_TO} className={eqv.graphHint()}>
      <RichMathText text={addedText} />
    </motion.p>
  ) : null;
  const equivalenceNote = isEqv ? <p className={eqv.success()}><RichMathText text={config.equivalenceNote} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        <span className={lab.badge({ tone: "solid" })}>{size(rel)} {graph.pairCountSuffix}</span>
      </div>

      <div className={eqv.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={clear} className={lab.toggle({ shape: "pill", outlined: true })}>
          {graph.clearLabel}
        </button>
      </div>
      {presetNote}

      <div className={eqv.layout()}>
        <div className={eqv.graphFrame()}>
          <EqvKinGraph houses={houses} rel={rel} colorOf={colorOf} hot={focus.hot} ghosts={focus.ghosts} selected={selected} onNodeClick={draw} />
          <p className={eqv.graphHint()}>
            {graphHint}
          </p>
          <div className={eqv.relationBox()}>
            <span className={lab.label({ size: "xs", caps: true })}>{graph.relationLabel}</span>{" "}
            <MathTex tex={relationTex(rel)} />
          </div>
        </div>
        <div className={eqv.panel()}>
          <span className={lab.label()}>{config.checksLabel}</span>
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
        </div>
      </div>

      <EqvClassList classes={classes} copy={classCopy} />
    </section>
  );
}
