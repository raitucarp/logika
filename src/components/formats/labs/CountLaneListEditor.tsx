import React from "react";
import { map, range } from "lodash-es";
import type { CountLaneConfiguration, CountNames } from "@/data/schema/cantor-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { groupTex } from "./count-math";
import type { useCountLane } from "./use-count-lane";
import { lab } from "./lab.styles";
import { count } from "./CantorLabs.styles";

const PLAIN_STEP_CLASS_NAME = count.step({ tone: "plain" });

interface CountLaneListEditorProps {
  readonly configuration: CountLaneConfiguration;
  readonly names: CountNames;
  readonly lane: ReturnType<typeof useCountLane>;
}

/** Edits the list of the house the player picked. */
export function CountLaneListEditor({ configuration, names, lane }: CountLaneListEditorProps) {
  const { state, count: houseCount, shorts } = lane;
  const renderMemberButton = (y: number) => {
    const toggleMember = () => lane.toggle(y);
    const memberButton = {
      "aria-pressed": state.grid[state.picked ?? 0][y],
      className: lab.memberToggle({ active: state.grid[state.picked ?? 0][y], fill: "secondary", shape: "mono" }),
    } as const;
    return (
      <button key={y} type={BUTTON_TYPE} {...memberButton} onClick={toggleMember}>
        {shorts[y]}
      </button>
    );
  };
  const memberButtons = map(range(houseCount), renderMemberButton);
  if (state.picked === null) return <RichLine className={count.note()} text={configuration.pickHint} />;
  return (
    <div className={count.panel()}>
      <RichLine className={lab.label()} text={fill(configuration.editLabel, { x: shorts[state.picked] })} />
      <div className={count.row()}>{memberButtons}</div>
      <RichLine
        className={PLAIN_STEP_CLASS_NAME}
        text={fill(names.listLine, { x: shorts[state.picked], list: groupTex(shorts, state.grid[state.picked]) })}
      />
    </div>
  );
}
