import { find, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { houseTarget } from "./current";
import type { Flow } from "./flow";
import { doorText, member } from "./rules";
import type { Target } from "./state";
import { fill, listOf, startValue } from "./text";

/** The hover note of whatever the pointer reaches: pieces, steps, buttons, ribbon chips, doors and the stair. */
export function createNotes(flow: Flow) {
  const { labels, state, spec } = flow;

  const doorNote = (door: number) => {
    const target = houseTarget(spec, state);
    const isInvited = !!target && member(target, door);
    const turn = state.turns[door];
    const called = turn !== undefined ? fill(labels.doorCalled, { n: turn }) : labels.doorUncalled;
    return fill(labels.noteDoor, { x: doorText(door), state: `${isInvited ? labels.doorInvited : labels.doorNot}, ${called}` });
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
    return tile ? fill(labels.noteSlot, { i: index + 1, note: tile.note }) : fill(labels.noteSlotEmpty, { i: index + 1 });
  };

  const startNote = () => {
    const programRound = flow.program();
    if (!programRound) return null;
    const list = listOf(labels, map(programRound.starts, (start) => (start === "last" ? labels.sayLast : startValue(labels, start))));
    return fill(programRound.startText ? labels.noteStand : labels.noteStart, { list });
  };

  const optionNote = (k: number) => {
    const { ask } = state;
    return ask && ask.options[k] !== undefined ? fill(labels.noteOption, { x: doorText(ask.door), n: ask.options[k] }) : null;
  };

  const noteFor = (target: Target): string | null =>
    match(target)
      .with({ tile: P.string }, ({ tile }) => {
        const piece = find(flow.program()?.tiles ?? [], { id: tile });
        return piece ? fill(labels.noteTile, { note: piece.note }) : null;
      })
      .with({ slot: P.number }, ({ slot }) => slotNote(slot))
      .with({ start: true }, () => startNote())
      .with({ btn: "run" }, () => labels.noteRun)
      .with({ btn: "clear" }, () => labels.noteClear)
      .with({ btn: "valid" }, () => labels.noteValid)
      .with({ btn: "invalid" }, () => labels.noteInvalid)
      .with({ opt: P.number }, ({ opt }) => optionNote(opt))
      .with({ chip: P.number }, ({ chip }) => chipNote(chip))
      .with({ door: P.number }, ({ door }) => doorNote(door))
      .with({ stair: true }, () => labels.noteStair)
      .otherwise(() => null);

  return { noteFor };
}

export type Notes = ReturnType<typeof createNotes>;
