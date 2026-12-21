import React from "react";
import { range, map } from "lodash-es";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import type { MasteryLevel } from "@/lib/curriculum/mastery";
import { masteryPip } from "./status.styles";

/** Three pips for the list rows and the inspector: dijejak, dipahami, dikuasai. */
export const PIP_LEVELS = range(1, 4);
const PIPS_CLASS_NAME = "flex items-center gap-0.5";

interface MasteryPipsProps {
  readonly level: MasteryLevel;
}

interface PipProps {
  readonly isFilled: boolean;
}

const Pip = ({ isFilled }: PipProps) => <span className={masteryPip({ filled: isFilled })} />;

type PipRowProps = React.PropsWithChildren;

const PipRow = ({ children }: PipRowProps) => (
  <span className={PIPS_CLASS_NAME} aria-hidden={IS_HIDDEN_FROM_READERS}>
    {children}
  </span>
);

export const MasteryPips = ({ level }: MasteryPipsProps) => {
  const renderLevelPip = (pipLevel: number) => <Pip key={pipLevel} isFilled={level >= pipLevel} />;
  const pips = map(PIP_LEVELS, renderLevelPip);
  return <PipRow>{pips}</PipRow>;
};
