import { find, map } from "lodash-es";
import { P, match } from "ts-pattern";
import { houseTarget } from "./current";
import type { Flow } from "./flow";
import { doorText, member } from "./rules";
import type { Target } from "./state";
import { fill, listOf, startValue } from "./text";

/** The hover note of whatever the pointer reaches: pieces, steps, buttons, ribbon chips, doors and the stair. */
export function createNotes(f: Flow) {
  const { labels, state, spec } = f;

  const doorNote = (door: number) => {
    const target = houseTarget(spec, state);
    const invited = !!target && member(target, door);
    const turn = state.turns[door];
    const called = turn !== undefined ? fill(labels.doorCalled, { n: turn }) : labels.doorUncalled;
    return fill(labels.noteDoor, { x: doorText(door), state: `${invited ? labels.doorInvited : labels.doorNot}, ${called}` });
  };

  const chipNote = (i: number) => {
    const r = f.round();
    if (r.kind === "judge") {
      const call = r.calls[i];
      return call === undefined ? null : fill(labels.noteChipJudge, { n: (r.turnFrom ?? 1) + i, x: call });
    }
    const chip = state.chips[i];
    if (!chip) return null;
    if (chip.door === null) return fill(labels.noteChipHush, { n: i + 1 });
    return fill(labels.noteChip, { n: i + 1, x: doorText(chip.door), xm: chip.door });
  };

  const slotNote = (i: number) => {
    const tile = find(f.program()?.tiles ?? [], { id: state.program[i] });
    return tile ? fill(labels.noteSlot, { i: i + 1, note: tile.note }) : fill(labels.noteSlotEmpty, { i: i + 1 });
  };

  const startNote = () => {
    const r = f.program();
    if (!r) return null;
    const list = listOf(labels, map(r.starts, (s) => (s === "last" ? labels.sayLast : startValue(labels, s))));
    return fill(r.startText ? labels.noteStand : labels.noteStart, { list });
  };

  const optionNote = (k: number) => {
    const q = state.ask;
    return q && q.options[k] !== undefined ? fill(labels.noteOption, { x: doorText(q.door), n: q.options[k] }) : null;
  };

  const noteFor = (t: Target): string | null =>
    match(t)
      .with({ tile: P.string }, ({ tile }) => {
        const piece = find(f.program()?.tiles ?? [], { id: tile });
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
