import React, { useState } from "react";
import { GiSpeaker, GiSpeakerOff } from "react-icons/gi";
import { map } from "lodash-es";
import { PropertyIcon } from "@/components/game-kit/goods/GoodIcon";
import { RichMathText } from "@/components/RichMathText";
import * as Blocks from "@/components/ui/Blocks";
import kitCopy from "@/data/copy/game-kit.json";
import { FormulaMembers, type FormulaMember } from "./FormulaMembers";
import { formulaPanel } from "./FormulaPanel.styles";

/** One numbered line of the panel: a warehouse and the set its sign names. */
export interface FormulaRow {
  readonly number: number;
  /** A roster sign, member by member; null for a set-builder sign. */
  readonly members: readonly FormulaMember[] | null;
  /** A set-builder sign as written, with the properties it asks about. */
  readonly formula: string;
  readonly properties: readonly string[];
  readonly isClosed: boolean;
}

export interface FormulaPanelProps {
  readonly rows: readonly FormulaRow[];
  /** What the chosen piece holds, as written; null when nothing is chosen. */
  readonly chosen: readonly FormulaMember[] | null;
  /** What to do with the chosen piece, shown here on phones instead of over the scene. */
  readonly chosenNote?: string | null;
  readonly isLabelled: boolean;
  readonly onToggleLabels: () => void;
  /** Whether the game may make its sounds, and the switch for it. */
  readonly isSoundOn: boolean;
  readonly onToggleSound: () => void;
}

const { title, chosen: chosenName, nothingChosen, showLabels, sound, closed } = kitCopy.formulaPanel;
const BUTTON = "button";

type RowFormulaProps = Pick<FormulaRow, "members" | "formula" | "properties">;

const renderProperty = (property: string) => <PropertyIcon key={property} property={property} />;

/** A roster sign shows its members with their pictures; a set-builder sign shows its properties' emblems first. */
const RowFormula = ({ members, formula, properties }: RowFormulaProps) => {
  if (members) return <FormulaMembers members={members} />;
  const emblems = map(properties, renderProperty);
  return (
    <Blocks.Span className={formulaPanel.builder()}>
      {emblems}
      <RichMathText text={formula} className={formulaPanel.formula()} />
    </Blocks.Span>
  );
};

const renderRow = ({ number, members, formula, properties, isClosed }: FormulaRow) => {
  const rowClassName = formulaPanel.row({ state: isClosed ? "closed" : "open" });
  const note = isClosed ? <Blocks.Span className={formulaPanel.note()}>{closed}</Blocks.Span> : null;
  return (
    <Blocks.Box key={number} className={rowClassName}>
      <Blocks.Span className={formulaPanel.number()}>{number}</Blocks.Span>
      <RowFormula members={members} formula={formula} properties={properties} />
      {note}
    </Blocks.Box>
  );
};

/** Folded, the board still shows every place's set in a line, so a phone never hides what goes where. */
const renderSummary = ({ number, members, properties, isClosed }: FormulaRow) => {
  const set = members ? <FormulaMembers members={members} /> : map(properties, renderProperty);
  const summaryClassName = formulaPanel.summaryItem({ state: isClosed ? "closed" : "open" });
  return (
    <Blocks.Span key={number} className={summaryClassName}>
      <Blocks.Span className={formulaPanel.number()}>{number}</Blocks.Span>
      {set}
    </Blocks.Span>
  );
};

/** The speaker only pictures the switch; its name is read out. */
const IS_DECORATIVE = true;
/** Labels floating over the scene keep clear of the panel. */
const IS_LABEL_OBSTACLE = true;
const SHEET_CLASS_NAME = formulaPanel.sheet();

/**
 * The formulas of a board, kept off the scene: every numbered place with its set, and what the player holds. The
 * numbers match the small badges in the world; a switch brings the floating labels back for whoever wants them.
 */

export const FormulaPanel = ({
  rows,
  chosen,
  chosenNote = null,
  isLabelled,
  onToggleLabels,
  isSoundOn,
  onToggleSound,
}: FormulaPanelProps) => {
  const toggleClassName = formulaPanel.toggle({ state: isLabelled ? "on" : "off" });
  const soundClassName = formulaPanel.soundToggle({ state: isSoundOn ? "on" : "off" });
  const soundIcon = isSoundOn ? (
    <GiSpeaker aria-hidden={IS_DECORATIVE} />
  ) : (
    <GiSpeakerOff aria-hidden={IS_DECORATIVE} />
  );
  const nothing = <Blocks.Span className={formulaPanel.note()}>{nothingChosen}</Blocks.Span>;
  const chosenFormula = chosen ? <FormulaMembers members={chosen} /> : nothing;
  const [isOpen, setOpen] = useState(false);
  const toggleOpen = () => setOpen(!isOpen);
  const drawnRows = map(rows, renderRow);
  const note = chosenNote ? <Blocks.Span className={formulaPanel.chosenNote()}>{chosenNote}</Blocks.Span> : null;
  const summaries = map(rows, renderSummary);
  const summary = <Blocks.Box className={formulaPanel.summary()}>{summaries}</Blocks.Box>;
  const list = isOpen ? <Blocks.Box className={formulaPanel.rows()}>{drawnRows}</Blocks.Box> : summary;
  return (
    <section className={SHEET_CLASS_NAME} data-label-obstacle={IS_LABEL_OBSTACLE}>
      <Blocks.Box className={formulaPanel.header()}>
        <button type={BUTTON} className={formulaPanel.title()} aria-expanded={isOpen} onClick={toggleOpen}>
          {title}
        </button>
        <button type={BUTTON} className={toggleClassName} aria-pressed={isLabelled} onClick={onToggleLabels}>
          {showLabels}
        </button>
        <button
          type={BUTTON}
          className={soundClassName}
          aria-pressed={isSoundOn}
          aria-label={sound}
          title={sound}
          onClick={onToggleSound}
        >
          {soundIcon}
        </button>
      </Blocks.Box>
      <Blocks.Box className={formulaPanel.chosen()}>
        <Blocks.Span className={formulaPanel.chosenName()}>{chosenName}</Blocks.Span>
        {chosenFormula}
      </Blocks.Box>
      {note}
      {list}
    </section>
  );
};
