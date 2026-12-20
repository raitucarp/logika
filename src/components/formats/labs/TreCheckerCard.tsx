"use client";

import React, { useMemo, useState } from "react";
import { countBy, filter, find, isEmpty, map, reject } from "lodash-es";
import type { TreesCheckerConfig, TreesLink } from "@/data/schema/trees-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { TreLinkSvg } from "./TreLinkSvg";
import { TreCheckList } from "./TreCheckList";
import { fillTemplate } from "./ord-poset-math";
import { isShortcut, orderSize, toggleLink, treeReport, witnessFocus, type TreeReport } from "./tre-check-math";
import { branchesOf } from "./tre-tree-math";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface KnotBoardProps {
  readonly report: TreeReport;
  readonly links: TreesLink[];
  readonly config: TreesCheckerConfig;
  readonly ids: string[];
  readonly selected: string | null;
  readonly clickKnot: (id: string) => void;
}

/** The knots and the links drawn between them. */
function KnotBoard({ report, links, config, ids, selected, clickKnot }: KnotBoardProps) {
  const shortcuts = filter(links, (l) => isShortcut(ids, report.leq, l));
  const failing = find(report.verdicts, { status: "breaks" });
  const focus = witnessFocus(failing?.witness ?? null, report.leq, links);
  const selectedName = find(config.nodes, { id: selected ?? "" })?.name;
  const treeRoot = report.isTree ? report.root : null;
  const graphHint = selectedName ? `${config.selectedPrefix} ${selectedName}${config.selectedSuffix}` : config.pickHint;
  const shortcutNote = !isEmpty(shortcuts) ? <RichLine className={prop.note()} text={config.shortcutNote} /> : null;
  return (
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
      <p className={prop.graphHint()}>{graphHint}</p>
      <FormulaBox className={prop.relationBox()} tex={fillTemplate(config.orderCountTex, { n: String(orderSize(ids, report.leq)) })} />
      <RichLine className={prop.graphHint()} text={config.orderNote} />
      {shortcutNote}
    </div>
  );
}

/** Lab 1: draw lines of descent between seven knots and check, demand by demand, whether they form a tree. */
export function TreCheckerCard({ config }: { readonly config: TreesCheckerConfig }) {
  const ids = useMemo(() => map(config.nodes, "id"), [config.nodes]);
  const [links, setLinks] = useState(config.startLinks);
  const [selected, setSelected] = useState<string | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);

  const report = useMemo(() => treeReport(ids, links), [ids, links]);

  const earned = countBy(report.verdicts, { status: "holds" }).true ?? 0;
  const preset = find(config.presets, { id: presetId ?? "" });

  const branchCount = branchesOf({
    nodes: map(config.nodes, ({ id, name }) => ({ id, label: id, name })),
    links: reject(links, (l) => isShortcut(ids, report.leq, l)),
  }).length;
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
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;

  const verdictClassName = prop.detail({ tone: report.isTree ? "holds" : "breaks" });
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.secondary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        <span className={LAB_BADGES.solid}>
          {config.scorePrefix} {earned}/{report.verdicts.length}
        </span>
      </div>

      <LabelledRow className={prop.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clear} className={LAB_BUTTONS.outlined}>
          {config.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <KnotBoard report={report} links={links} config={config} ids={ids} selected={selected} clickKnot={clickKnot} />
        <LabelledRow className={prop.panel()} label={config.conditionsLabel}>
          <TreCheckList config={config} verdicts={report.verdicts} root={report.root} />
          <RichLine className={verdictClassName} text={verdict} />
        </LabelledRow>
      </div>
    </section>
  );
}
