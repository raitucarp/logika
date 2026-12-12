"use client";

import React, { useMemo, useState } from "react";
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
import { classIndexOf, closeBy, equivalenceClosure, quotient, toArrows, verdicts, type Arrow } from "./eqv-relation-math";
import { fillSlots, relationTex, witnessArrows } from "./eqv-format";
import { classHex } from "./eqv-palette";
import { useEqvRelation } from "./use-eqv-relation";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvCloserCardProps {
  config: EquivalenceCloserConfig;
  houses: EquivalenceHouse[];
  properties: EquivalencePropertyCopy[];
  graph: EquivalenceGraphCopy;
  classCopy: EquivalenceClassCopy;
}

/** Lab 1: draw kin links between houses, let the lab close them, and watch the kin groups appear. */
export function EqvCloserCard({ config, houses, properties, graph, classCopy }: EqvCloserCardProps) {
  const domain = useMemo(() => map(houses, "id"), [houses]);
  const startRel = useMemo(() => toArrows(config.startLinks), [config.startLinks]);
  const { rel, selected, clickNode, replace } = useEqvRelation(domain, startRel);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [focused, setFocused] = useState<EquivalencePropertyId | null>(null);
  const [added, setAdded] = useState<number | null>(null);

  const report = verdicts(domain, rel);
  const isEqv = report.every((v) => v.witness === null);
  const classes = isEqv ? quotient(domain, rel) : null;
  const focus = witnessArrows(focused ? find(report, { id: focused })?.witness ?? null : null);
  const preset = find(config.presets, { id: presetId ?? "" });
  const selectedName = find(houses, { id: selected ?? "" })?.name;
  const colorOf = (id: string) => classHex(classes ? classIndexOf(classes, id) : -1);

  const apply = (next: Arrow[]) => {
    setAdded(size(next) - size(rel));
    replace(next);
  };

  const loadPreset = (id: string) => {
    const next = find(config.presets, { id });
    if (!next) return;
    setPresetId(id);
    setAdded(null);
    replace(toArrows(next.links));
  };

  const clear = () => {
    setPresetId(null);
    setAdded(null);
    replace([]);
  };

  const draw = (id: string) => {
    setPresetId(null);
    setAdded(null);
    clickNode(id);
  };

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
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => loadPreset(p.id)} className={lab.toggle({ active: presetId === p.id, shape: "pill" })}>
            {p.label}
          </button>
        ))}
        <button type="button" onClick={clear} className={lab.toggle({ shape: "pill", outlined: true })}>
          {graph.clearLabel}
        </button>
      </div>
      {preset && <p className={eqv.note()}><RichMathText text={preset.note} /></p>}

      <div className={eqv.layout()}>
        <div className={eqv.graphFrame()}>
          <EqvKinGraph houses={houses} rel={rel} colorOf={colorOf} hot={focus.hot} ghosts={focus.ghosts} selected={selected} onNodeClick={draw} />
          <p className={eqv.graphHint()}>
            {selectedName ? `${graph.selectedPrefix} ${selectedName}${graph.selectedSuffix}` : graph.pickHint}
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
            onClose={(id) => apply(closeBy(id, domain, rel))}
          />
          {!isEqv && (
            <button type="button" onClick={() => apply(equivalenceClosure(domain, rel))} className={lab.toggle({ shape: "pill", active: true })}>
              {config.closeAllLabel}
            </button>
          )}
          {added !== null && (
            <motion.p key={`${added}-${size(rel)}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={eqv.graphHint()}>
              <RichMathText text={added > 0 ? fillSlots(config.addedNote, { count: added }) : config.nothingAddedNote} />
            </motion.p>
          )}
          {isEqv && <p className={eqv.success()}><RichMathText text={config.equivalenceNote} /></p>}
        </div>
      </div>

      <EqvClassList classes={classes} copy={classCopy} />
    </section>
  );
}
