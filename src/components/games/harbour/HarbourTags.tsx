import React from "react";
import { GiSailboat } from "react-icons/gi";
import { map, reduce, replace, uniq } from "lodash-es";
import { PropertyIcon } from "@/components/game-kit/goods/GoodIcon";
import { FormulaMembers, type FormulaMember } from "@/components/game-kit/hud/FormulaMembers";
import { RichMathText } from "@/components/RichMathText";
import * as Blocks from "@/components/ui/Blocks";
import kitCopy from "@/data/copy/game-kit.json";
import { harbourLabels } from "./harbour-labels.styles";
import type { HarbourWarehouse } from "./play/harbour-types";
import { membersIn, propertiesOf } from "./use-board-report";
import type { Labels } from "../dermaga/types";

interface SignContentProps {
  readonly warehouses: readonly HarbourWarehouse[];
  readonly labels: Labels;
  /** The warehouses this sign now speaks for: its own first, then any joined into it. */
  readonly lines: readonly number[];
  readonly isClosed: boolean;
  readonly isDetailed: boolean;
}

interface CrateContentProps {
  readonly members: readonly FormulaMember[];
  readonly isChosen: boolean;
  readonly isPointedAt: boolean;
  /** Wide boards explain the crate over the scene; on phones the panel does. */
  readonly hasDetail: boolean;
}

interface BoatContentProps {
  readonly label: string;
  readonly isDetailed: boolean;
}

interface SetOfWarehouseProps {
  readonly warehouse: HarbourWarehouse;
  readonly labels: Labels;
}

interface DetailProps {
  /** The first, bold line: what it holds. */
  readonly lead: string;
  readonly text: string;
}

const {
  members: membersText,
  items: itemsText,
  sendHere,
  pickCrate,
  chooseDoor,
  boatHint,
  joined,
} = kitCopy.harbourTags;
const fill = (template: string, values: Readonly<Record<string, number | string>>) => {
  const put = (text: string, value: number | string, key: string) => replace(text, `{${key}}`, String(value));
  return reduce(values, put, template);
};

const OPEN_BADGE = harbourLabels.badge({ state: "open" });
const Detail = ({ lead, text }: DetailProps) => (
  <Blocks.Span className={harbourLabels.detail()}>
    <Blocks.Span className={harbourLabels.detailLead()}>{lead}</Blocks.Span>
    <Blocks.Span>{text}</Blocks.Span>
  </Blocks.Span>
);

/** One warehouse's set: members with their pictures, or for a set-builder sign its emblems and formula. */
const SetOfWarehouse = ({ warehouse, labels }: SetOfWarehouseProps) => {
  const { set, sign, specification } = warehouse;
  if (!specification.where) return <FormulaMembers members={membersIn(labels)(set)} />;
  const renderProperty = (property: string) => <PropertyIcon key={property} property={property} />;
  const emblems = map(propertiesOf(specification.where), renderProperty);
  return (
    <Blocks.Span className={harbourLabels.signLine()}>
      {emblems}
      <RichMathText text={sign} />
    </Blocks.Span>
  );
};

/** A warehouse's sign: number, set, and on a closer look how many members it keeps and what a click does. */
export const SignContent = ({ warehouses, labels, lines, isClosed, isDetailed }: SignContentProps) => {
  const [own] = lines;
  const renderLine = (line: number, at: number) => {
    const rank = at === 0 ? "own" : "joined";
    const number = line + 1;
    const lineClassName = harbourLabels.signLine({ rank });
    return (
      <Blocks.Span key={line} className={lineClassName}>
        <Blocks.Span className={OPEN_BADGE}>{number}</Blocks.Span>
        <SetOfWarehouse warehouse={warehouses[line]} labels={labels} />
      </Blocks.Span>
    );
  };
  const drawn = map(lines, renderLine);
  const count = warehouses[own]?.set.length ?? 0;
  const lead = isClosed ? joined : fill(membersText, { count });
  const hint = isClosed ? "" : fill(sendHere, { key: own + 1 });
  const detail = isDetailed ? <Detail lead={lead} text={hint} /> : null;
  return (
    <>
      <Blocks.Span className={harbourLabels.signLines()}>{drawn}</Blocks.Span>
      {detail}
    </>
  );
};

/** A crate's tag: its goods as written, and once pointed at or chosen, what it holds and what to do next. */
const countOf = (members: readonly FormulaMember[]) =>
  fill(itemsText, { count: members.length, distinct: uniq(map(members, "id")).length });

/** The chosen crate in words, for the panel on phones: what it holds, then what to do. */
export const chosenNoteOf = (members: readonly FormulaMember[]) => `${countOf(members)}. ${chooseDoor}`;

export const CrateContent = ({ members, isChosen, isPointedAt, hasDetail }: CrateContentProps) => {
  const count = countOf(members);
  const hint = isChosen ? chooseDoor : pickCrate;
  const isOpen = isChosen || isPointedAt;
  const detail = isOpen && hasDetail ? <Detail lead={count} text={hint} /> : null;
  const isCompact = !isOpen;
  return (
    <Blocks.Span className={harbourLabels.signLines()}>
      <FormulaMembers members={members} isCompact={isCompact} />
      {detail}
    </Blocks.Span>
  );
};

/** The boat's picture repeats its name for the eye; readers of the page hear the name once. */
const IS_DECORATIVE = true;

/** The boat's tag, with what sending a crate back means when pointed at. */
export const BoatContent = ({ label, isDetailed }: BoatContentProps) => {
  const detail = isDetailed ? <Detail lead={label} text={boatHint} /> : null;
  return (
    <>
      <Blocks.Span className={harbourLabels.boatTitle()}>
        <GiSailboat aria-hidden={IS_DECORATIVE} />
        {label}
      </Blocks.Span>
      {detail}
    </>
  );
};
