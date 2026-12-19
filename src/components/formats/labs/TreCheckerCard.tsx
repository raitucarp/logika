"use client";

import React, { useMemo, useState } from "react";
import { countBy, filter, find, isEmpty, map, reject } from "lodash-es";
import type { TreesCheckerConfig } from "@/data/schema/trees-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { TreLinkSvg } from "./TreLinkSvg";
import { TreCheckList } from "./TreCheckList";
import { fillTemplate } from "./ord-poset-math";
import { isShortcut, orderSize, toggleLink, treeReport, witnessFocus } from "./tre-check-math";
import { branchesOf } from "./tre-tree-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

/** Lab 1: draw lines of descent between seven knots and check, demand by demand, whether they form a tree. */
export function TreCheckerCard({ config }: { readonly config: TreesCheckerConfig }) {
  const ids = useMemo(() => map(config.nodes, "id"), [config.nodes]);
  const [links, setLinks] = useState(config.startLinks);
  const [selected, setSelected] = useState<string | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);

  const report = useMemo(() => treeReport(ids, links), [ids, links]);
  const shortcuts = filter(links, (l) => isShortcut(ids, report.leq, l));
  const failing = find(report.verdicts, { status: "breaks" });
  const focus = witnessFocus(failing?.witness ?? null, report.leq, links);
  const earned = countBy(report.verdicts, { status: "holds" }).true ?? 0;
  const preset = find(config.presets, { id: presetId ?? "" });
  const selectedName = find(config.nodes, { id: selected ?? "" })?.name;
  const branchCount = branchesOf({ nodes: map(config.nodes, ({ id, name }) => ({ id, label: id, name })), links: reject(links, (l) => isShortcut(ids, report.leq, l)) }).length;
  const verdict = report.isTree
    ? fillTemplate(config.treeVerdict, { r: report.root ?? "", n: String(branchCount) })
    : config.notTreeVerdict;

  const loadPreset = (id: string) => {
    const next = find(config.presets, { id });
    if (!next) return;
    setPresetId(id);
    setSelected(null);
    setLinks(next.links);
  };

  const clickKnot = (id: string) => {
    if (selected === null) {
      setSelected(id);
      return;
    }
    if (selected !== id) {
      setLinks((prev) => toggleLink(ids, prev, selected, id));
      setPresetId(null);
    }
    setSelected(null);
  };

  const clear = () => {
    setPresetId(null);
    setSelected(null);
    setLinks([]);
  };

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => loadPreset(id);
    return (
      <button key={id} type="button" onClick={loadThisPreset} className={lab.toggle({ active: presetId === id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <p className={prop.note()}><RichMathText text={preset.note} /></p> : null;
  const treeRoot = report.isTree ? report.root : null;
  const graphHint = selectedName ? `${config.selectedPrefix} ${selectedName}${config.selectedSuffix}` : config.pickHint;
  const shortcutNote = !isEmpty(shortcuts) ? <p className={prop.note()}><RichMathText text={config.shortcutNote} /></p> : null;
  const verdictClassName = prop.detail({ tone: report.isTree ? "holds" : "breaks" });
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        <span className={lab.badge({ tone: "solid" })}>{config.scorePrefix} {earned}/{report.verdicts.length}</span>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={clear} className={lab.toggle({ shape: "pill", outlined: true })}>
          {config.clearLabel}
        </button>
      </div>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <TreLinkSvg
            nodes={config.nodes}
            links={links}
            selected={selected}
            witnessKnots={focus.knots}
            witnessLines={focus.lines}
            shortcuts={shortcuts}
            root={treeRoot}
            onNodeClick={clickKnot}
          />
          <p className={prop.graphHint()}>
            {graphHint}
          </p>
          <div className={prop.relationBox()}>
            <MathTex tex={fillTemplate(config.orderCountTex, { n: String(orderSize(ids, report.leq)) })} />
          </div>
          <p className={prop.graphHint()}><RichMathText text={config.orderNote} /></p>
          {shortcutNote}
        </div>
        <div className={prop.panel()}>
          <span className={lab.label()}>{config.conditionsLabel}</span>
          <TreCheckList config={config} verdicts={report.verdicts} root={report.root} />
          <p className={verdictClassName}><RichMathText text={verdict} /></p>
        </div>
      </div>
    </section>
  );
}
