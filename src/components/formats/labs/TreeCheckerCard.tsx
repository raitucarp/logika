"use client";

import { useMemo, useState } from "react";
import { countBy, find, map, reject } from "lodash-es";
import type { TreesCheckerConfiguration, TreesLink, TreesNode, TreesPreset } from "@/data/schema/trees-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { TreeCheckList } from "./TreeCheckList";
import { fillTemplate } from "./order-poset-math";
import { isShortcut, toggleLink, treeReport } from "./tree-check-math";
import { branchesOf } from "./tree-tree-math";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { KnotBoard } from "./tree-checker-card-parts";

const createNode = ({ id, name }: TreesNode) => ({ id, label: id, name });

interface TreeCheckerCardProps {
  readonly configuration: TreesCheckerConfiguration;
}

/** Lab 1: draw lines of descent between seven knots and check, demand by demand, whether they form a tree. */
export function TreeCheckerCard({ configuration }: TreeCheckerCardProps) {
  const ids = useMemo(() => map(configuration.nodes, "id"), [configuration.nodes]);
  const [links, setLinks] = useState(configuration.startLinks);
  const [selected, setSelected] = useState<string | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);

  const report = useMemo(() => treeReport(ids, links), [ids, links]);

  const earned = countBy(report.verdicts, { status: "holds" }).true ?? 0;
  const preset = find(configuration.presets, { id: presetId ?? "" });
  const isShortcutCandidate = (link: TreesLink) => isShortcut(ids, report.lessOrEqual, link);

  const branchCount = branchesOf({
    nodes: map(configuration.nodes, createNode),
    links: reject(links, isShortcutCandidate),
  }).length;
  const verdict = report.isTree
    ? fillTemplate(configuration.treeVerdict, { r: report.root ?? "", n: String(branchCount) })
    : configuration.notTreeVerdict;

  const loadPreset = (id: string) => {
    const next = find(configuration.presets, { id });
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
      const updateLinks = (previous: TreesLink[]) => toggleLink(ids, previous, selected, id);
      setLinks(updateLinks);
      setPresetId(null);
    }
    setSelected(null);
  };

  const clear = () => {
    setPresetId(null);
    setSelected(null);
    setLinks([]);
  };
  const renderPresetButton = ({ id, label }: TreesPreset) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;

  const verdictClassName = prop.detail({ tone: report.isTree ? "holds" : "breaks" });
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading
          tone={LAB_TONES.secondary}
          eyebrow={configuration.eyebrow}
          title={configuration.title}
          hint={configuration.hint}
        />
        <span className={LAB_BADGES.solid}>
          {configuration.scorePrefix} {earned}/{report.verdicts.length}
        </span>
      </div>

      <LabelledRow className={prop.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clear} className={LAB_BUTTONS.outlined}>
          {configuration.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <KnotBoard
          report={report}
          links={links}
          configuration={configuration}
          ids={ids}
          selected={selected}
          clickKnot={clickKnot}
        />
        <LabelledRow className={prop.panel()} label={configuration.conditionsLabel}>
          <TreeCheckList configuration={configuration} verdicts={report.verdicts} root={report.root} />
          <RichLine className={verdictClassName} text={verdict} />
        </LabelledRow>
      </div>
    </section>
  );
}
