"use client";

import React, { useMemo, useState } from "react";
import { filter, find, includes, isEmpty, isEqual, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesExplorerConfig } from "@/data/schema/trees-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { TreTreeSvg, type ExplorerTone } from "./TreTreeSvg";
import { TreKnotList } from "./TreKnotList";
import { fillTemplate } from "./ord-poset-math";
import { ancestorsOf, branchesOf, childrenOf, descendantsOf, maxBranching, parentOf, rootOf, shapeFrom, treeLayout } from "./tre-tree-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { tre } from "./TreesLabs.styles";

/** Lab 2: pick a knot to see its ancestors, parent, successors and descendants, and trace every branch. */
export function TreBranchCard({ config }: { config: TreesExplorerConfig }) {
  const [shapeId, setShapeId] = useState(config.shapes[0]?.id ?? "");
  const [picked, setPicked] = useState<string | null>(null);
  const [traced, setTraced] = useState<string[]>([]);

  const shapeCfg = find(config.shapes, { id: shapeId }) ?? config.shapes[0];
  const shape = useMemo(() => shapeFrom(shapeCfg.source, config.emptyLabel), [shapeCfg, config.emptyLabel]);
  const layout = useMemo(() => treeLayout(shape), [shape]);
  const branches = useMemo(() => branchesOf(shape), [shape]);
  const labelOf = (id: string) => find(shape.nodes, { id })?.label ?? id;
  const nameOf = (id: string) => find(shape.nodes, { id })?.name ?? id;

  const chain = picked ? ancestorsOf(shape, picked) : [];
  const kids = picked ? childrenOf(shape, picked) : [];
  const above = picked ? descendantsOf(shape, picked) : [];
  const parent = picked ? parentOf(shape, picked) : null;
  const shownBranches = picked ? filter(branches, (b) => includes(b, picked)) : branches;

  const toneOf = (id: string): ExplorerTone =>
    match({ me: id === picked, kid: includes(kids, id), up: includes(above, id), down: includes(chain, id) })
      .with({ me: true }, (): ExplorerTone => "picked")
      .with({ kid: true }, (): ExplorerTone => "child")
      .with({ up: true }, (): ExplorerTone => "descendant")
      .with({ down: true }, (): ExplorerTone => "ancestor")
      .otherwise((): ExplorerTone => "idle");

  const kindNote = match({ root: picked === rootOf(shape), leaf: isEmpty(kids) })
    .with({ root: true }, () => config.rootNote)
    .with({ leaf: true }, () => fillTemplate(config.leafNote, { x: nameOf(picked ?? "") }))
    .otherwise(() => config.innerNote);

  const chooseShape = (id: string) => {
    setShapeId(id);
    setPicked(null);
    setTraced([]);
  };
  const pick = (id: string) => {
    setPicked((prev) => (prev === id ? null : id));
    setTraced([]);
  };
  const trace = (b: string[]) => setTraced((prev) => (isEqual(prev, b) ? [] : b));

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.shapesLabel}</span>
        {map(config.shapes, (s) => (
          <button key={s.id} type="button" onClick={() => chooseShape(s.id)} className={lab.toggle({ active: s.id === shapeCfg.id, shape: "pill" })}>
            {s.label}
          </button>
        ))}
      </div>
      <p className={prop.note()}><RichMathText text={shapeCfg.note} /></p>

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <TreTreeSvg shape={shape} spots={layout.spots} slots={layout.slots} depth={layout.depth} toneOf={toneOf} branch={traced} onPick={pick} />
          <div className={prop.relationBox()}>
            <MathTex tex={fillTemplate(config.branchCountTex, { n: String(branches.length) })} />
          </div>
          <p className={prop.graphHint()}><RichMathText text={fillTemplate(config.branchingNote, { k: String(maxBranching(shape)) })} /></p>
        </div>
        <div className={prop.panel()}>
          {picked ? (
            <>
              <p className={prop.detail({ tone: "holds" })}>
                <strong>{config.selectedPrefix} {nameOf(picked)}.</strong> <RichMathText text={kindNote} />
              </p>
              <div className={tre.lists()}>
                <TreKnotList label={config.ancestorsLabel} labels={map(chain, labelOf)} none={config.noneLabel} tone="ancestors" />
                <TreKnotList label={config.parentLabel} labels={parent ? [labelOf(parent)] : []} none={config.noneLabel} tone="parent" />
                <TreKnotList label={config.childrenLabel} labels={map(kids, labelOf)} none={config.noneLabel} tone="children" />
                <TreKnotList label={config.descendantsLabel} labels={map(above, labelOf)} none={config.noneLabel} tone="descendants" />
              </div>
              <div className={prop.relationBox()}>
                <MathTex tex={fillTemplate(config.throughCountTex, { x: labelOf(picked), n: String(shownBranches.length) })} />
              </div>
            </>
          ) : (
            <p className={prop.detail({ tone: "idle" })}><RichMathText text={config.pickPrompt} /></p>
          )}
          <span className={lab.label()}>{picked ? config.branchesLabel : config.allBranchesLabel}</span>
          <div className={tre.chips()}>
            {map(shownBranches, (b) => (
              <button key={join(b, ">")} type="button" onClick={() => trace(b)} className={tre.branchChip({ active: isEqual(traced, b) })}>
                {join(map(b, labelOf), " – ")}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
