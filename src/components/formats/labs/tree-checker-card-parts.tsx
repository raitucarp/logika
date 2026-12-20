import { filter, find, isEmpty } from "lodash-es";
import type { TreesCheckerConfiguration, TreesLink } from "@/data/schema/trees-lab";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { TreeLinkSvg } from "./TreeLinkSvg";
import { fillTemplate } from "./order-poset-math";
import { isShortcut, orderSize } from "./tree-check-math";
import { witnessFocus } from "./tree-witness-focus";
import { type TreeReport } from "./tree-check-types";
import { prop } from "./PropertiesLabs.styles";

interface KnotBoardProps {
  readonly report: TreeReport;
  readonly links: TreesLink[];
  readonly configuration: TreesCheckerConfiguration;
  readonly ids: string[];
  readonly selected: string | null;
  readonly clickKnot: (id: string) => void;
}

/** The knots and the links drawn between them. */
export function KnotBoard({ report, links, configuration, ids, selected, clickKnot }: KnotBoardProps) {
  const isShortcutCandidate = (link: TreesLink) => isShortcut(ids, report.lessOrEqual, link);
  const shortcuts = filter(links, isShortcutCandidate);
  const failing = find(report.verdicts, { status: "breaks" });
  const focus = witnessFocus(failing?.witness ?? null, report.lessOrEqual, links);
  const selectedName = find(configuration.nodes, { id: selected ?? "" })?.name;
  const treeRoot = report.isTree ? report.root : null;
  const graphHint = selectedName
    ? `${configuration.selectedPrefix} ${selectedName}${configuration.selectedSuffix}`
    : configuration.pickHint;
  const shortcutNote = !isEmpty(shortcuts) ? (
    <RichLine className={prop.note()} text={configuration.shortcutNote} />
  ) : null;
  return (
    <div className={prop.graphFrame()}>
      <TreeLinkSvg
        nodes={configuration.nodes}
        links={links}
        selected={selected}
        witnessKnots={focus.knots}
        witnessLines={focus.lines}
        shortcuts={shortcuts}
        root={treeRoot}
        onNodeClick={clickKnot}
      />
      <p className={prop.graphHint()}>{graphHint}</p>
      <FormulaBox
        className={prop.relationBox()}
        tex={fillTemplate(configuration.orderCountTex, { n: String(orderSize(ids, report.lessOrEqual)) })}
      />
      <RichLine className={prop.graphHint()} text={configuration.orderNote} />
      {shortcutNote}
    </div>
  );
}
