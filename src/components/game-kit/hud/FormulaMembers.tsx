import React, { Fragment } from "react";
import { isEmpty, map } from "lodash-es";
import { EmptyCrateIcon, GoodIcon } from "@/components/game-kit/goods/GoodIcon";
import { richMath } from "@/components/RichMathText.styles";
import * as Blocks from "@/components/ui/Blocks";

/** A member of a set as the panel writes it: the good's id for its picture, and its name in the game's words. */
export interface FormulaMember {
  readonly id: string;
  readonly name: string;
}

interface FormulaMembersProps {
  readonly members: readonly FormulaMember[];
  /** Pictures only, no names or braces: a chip that sits on the thing itself. */
  readonly isCompact?: boolean;
}

const OPEN = "{";
const CLOSE = "}";
const COMMA = ",";
const EMPTY_SET = "∅";
const MEMBER_CLASS_NAME = "inline-flex items-center gap-[0.25em] whitespace-nowrap";
const ROSTER_CLASS_NAME = "inline-flex flex-wrap items-center gap-x-[0.3em] gap-y-0.5 font-mono-code";
const bracket = richMath.token({ tone: "bracket" });
const operator = richMath.token({ tone: "operator" });
const variable = richMath.token({ tone: "variable" });
const symbol = richMath.token({ tone: "symbol" });

const renderMember = ({ id, name }: FormulaMember, index: number, members: readonly FormulaMember[]) => {
  const isLast = index === members.length - 1;
  const after = isLast ? (
    <Blocks.Span className={bracket}>{CLOSE}</Blocks.Span>
  ) : (
    <Blocks.Span className={operator}>{COMMA}</Blocks.Span>
  );
  return (
    <Fragment key={index}>
      <Blocks.Span className={MEMBER_CLASS_NAME}>
        <GoodIcon item={id} />
        <Blocks.Span className={variable}>{name}</Blocks.Span>
        {after}
      </Blocks.Span>
    </Fragment>
  );
};

/**
 * A set in roster notation with a picture beside every member, coloured by the same tokens as every formula of the
 * site. Repeats are kept, so a crate reads as written; the empty set is ∅ with an empty crate.
 */
const CHIP_CLASS_NAME = "inline-flex items-center gap-[0.2em] text-[1.15em]";
const renderPicture = ({ id }: FormulaMember, index: number) => <GoodIcon key={index} item={id} />;

export const FormulaMembers = ({ members, isCompact = false }: FormulaMembersProps) => {
  if (isCompact && !isEmpty(members)) {
    const pictures = map(members, renderPicture);
    return <Blocks.Span className={CHIP_CLASS_NAME}>{pictures}</Blocks.Span>;
  }
  if (isEmpty(members)) {
    return (
      <Blocks.Span className={ROSTER_CLASS_NAME}>
        <EmptyCrateIcon />
        <Blocks.Span className={symbol}>{EMPTY_SET}</Blocks.Span>
      </Blocks.Span>
    );
  }
  const drawn = map(members, renderMember);
  return (
    <Blocks.Span className={ROSTER_CLASS_NAME}>
      <Blocks.Span className={bracket}>{OPEN}</Blocks.Span>
      {drawn}
    </Blocks.Span>
  );
};
