import { constant, find, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { houseTarget } from "./current";
import type { Flow } from "./flow";
import { doorText, member } from "./rules";
import type { Target } from "./state";
import { fill, listOf, startValue } from "./text";
import type { Start } from "./types";

interface WhenWithTileInput {
  tile: string;
}

interface WhenWithSlotInput {
  slot: number;
}

interface WhenWithOptionIndexInput {
  optionIndex: number;
}

interface WhenWithChipInput {
  chip: number;
}

interface WhenWithDoorInput {
  door: number;
}

/** The hover note of whatever the pointer reaches: pieces, steps, buttons, ribbon chips, doors and the stair. */
export function createNotes(flow: Flow) {
  const { labels, state, specification } = flow;

  const doorNote = (door: number) => {
    const target = houseTarget(specification, state);
    const isInvited = !!target && member(target, door);
    const turn = state.turns[door];
    const called = turn !== undefined ? fill(labels.doorCalled, { n: turn }) : labels.doorUncalled;
    return fill(labels.noteDoor, {
      x: doorText(door),
      state: `${isInvited ? labels.doorInvited : labels.doorNot}, ${called}`,
    });
  };

  const chipNote = (index: number) => {
    const round = flow.round();
    if (round.kind === "judge") {
      const call = round.calls[index];
      return call === undefined ? null : fill(labels.noteChipJudge, { n: (round.turnFrom ?? 1) + index, x: call });
    }
    const chip = state.chips[index];
    if (!chip) return null;
    if (chip.door === null) return fill(labels.noteChipHush, { n: index + 1 });
    return fill(labels.noteChip, { n: index + 1, x: doorText(chip.door), xm: chip.door });
  };

  const slotNote = (index: number) => {
    const tile = find(flow.program()?.tiles ?? [], { id: state.program[index] });
    return tile
      ? fill(labels.noteSlot, { i: index + 1, note: tile.note })
      : fill(labels.noteSlotEmpty, { i: index + 1 });
  };

  const startNote = () => {
    const programRound = flow.program();
    if (!programRound) return null;
    const describeStart = (start: Start) => (start === "last" ? labels.sayLast : startValue(labels, start));
    const list = listOf(labels, map(programRound.starts, describeStart));
    return fill(programRound.startText ? labels.noteStand : labels.noteStart, { list });
  };

  const optionNote = (optionIndex: number) => {
    const { ask } = state;
    return ask && ask.options[optionIndex] !== undefined
      ? fill(labels.noteOption, { x: doorText(ask.door), n: ask.options[optionIndex] })
      : null;
  };

  const noteFor = (target: Target): string | null => {
    const whenWithTile = ({ tile }: WhenWithTileInput) => {
      const piece = find(flow.program()?.tiles ?? [], { id: tile });
      return piece ? fill(labels.noteTile, { note: piece.note }) : null;
    };
    const whenWithSlot = ({ slot }: WhenWithSlotInput) => slotNote(slot);
    const whenStart = () => startNote();
    const whenWithOptionIndex = ({ optionIndex }: WhenWithOptionIndexInput) => optionNote(optionIndex);
    const whenWithChip = ({ chip }: WhenWithChipInput) => chipNote(chip);
    const whenWithDoor = ({ door }: WhenWithDoorInput) => doorNote(door);
    return match(target)
      .with({ tile: P.string }, whenWithTile)
      .with({ slot: P.number }, whenWithSlot)
      .with({ start: true }, whenStart)
      .with({ button: "run" }, constant(labels.noteRun))
      .with({ button: "clear" }, constant(labels.noteClear))
      .with({ button: "valid" }, constant(labels.noteValid))
      .with({ button: "invalid" }, constant(labels.noteInvalid))
      .with({ optionIndex: P.number }, whenWithOptionIndex)
      .with({ chip: P.number }, whenWithChip)
      .with({ door: P.number }, whenWithDoor)
      .with({ stair: true }, constant(labels.noteStair))
      .otherwise(constant(null));
  };

  return { noteFor };
}

export type Notes = ReturnType<typeof createNotes>;
