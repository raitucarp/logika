import { constant, includes, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { EASE } from "../engine";
import { encode, normalizedBox, type Box } from "./rules";
import type { Context, Outcome } from "./outcome";
import { boxText, codeText, fill, nameOf, promptOf, scribeName } from "./text";
import type { TaskKind, TaskSpecification } from "./types";
import type {
  Tile,
  ToggleTileGroupInput,
  TrayToken,
  WhenSortInput,
  WhenUnpackBoxInput,
  WhenUnpackTagInput,
} from "./tasks-types";

/** Starting each task (what the mat, the order board and the floor show) and moving on to the next one. */

/** Inner sets onto baskets: the smaller set into the small basket, the other into the big one. */
const basketsOf = (box: Box): [string[], string[]] => {
  const [first, second] = sortBy(normalizedBox(box), "length");
  return [first ?? [], second ?? []];
};

const whenUnpackBox = ({ from, pair }: WhenUnpackBoxInput) => encode(from, pair);
const whenSort = ({ box }: WhenSortInput) => normalizedBox(box);
const otherwiseEmptyBox = () => [];

/** The box a task shows on the mat (packing shows what the player has packed). */
export const boxOf = (task: TaskSpecification, small: string[], big: string[]): Box => {
  const whenPack = () => normalizedBox([small, big]);
  return match(task)
    .with({ kind: "pack" }, whenPack)
    .with({ kind: "unpack" }, whenUnpackBox)
    .with({ kind: "sort" }, whenSort)
    .otherwise(otherwiseEmptyBox);
};

export function createTasks(context: Context, out: Outcome) {
  const { hud, toast, win } = out;
  const { tween, specification, labels, scene, state, alive } = context;
  const current = () => specification.tasks[state.task];

  const readingText = () => {
    const writeReadingName = (index: number) =>
      state.reading[index] ? nameOf(specification, state.reading[index]) : labels.blank;
    const [first, second] = map([0, 1], writeReadingName);
    return fill(labels.reading, { a: first, b: second });
  };

  const hintOf = (taskKind: TaskKind) =>
    match(taskKind)
      .with("pack", constant(labels.hintPack))
      .with("unpack", constant(labels.hintUnpack))
      .with("sort", constant(labels.hintSort))
      .with("judge", constant(labels.hintJudge))
      .with("argue", constant(labels.hintArgue))
      .exhaustive();

  /** Brings the diorama in step with the state: mat, held token, tiles, hover marker. */
  const refresh = () => {
    const task = current();
    if (task && (task.kind === "pack" || task.kind === "unpack" || task.kind === "sort")) {
      const box = boxOf(task, state.small, state.big);
      const [small, big] = task.kind === "pack" ? [state.small, state.big] : basketsOf(box);
      const whenUnpackTag = ({ from }: WhenUnpackTagInput) =>
        `${fill(labels.tagFrom, { scribe: scribeName(from, labels) })} · ${readingText()}`;
      const tag = match(task)
        .with({ kind: "unpack" }, whenUnpackTag)
        .with({ kind: "sort" }, constant(labels.tagNone))
        .otherwise(constant(null));
      scene.crate.show(small, big, boxText(specification, box, labels), tag);
    } else scene.crate.hide();
    const isArguing = task?.kind === "argue";
    const isHandsOn = task?.kind === "pack" || task?.kind === "unpack";
    const toggleTileGroup = ({ group }: ToggleTileGroupInput) => (group.visible = isArguing);
    scene.tiles.forEach(toggleTileGroup);
    const toggleTrayGroup = ({ group }: TrayToken) => (group.visible = isHandsOn);
    scene.tray.forEach(toggleTrayGroup);
    const isTokenOfHolding = ({ group }: TrayToken) => group.userData.token === state.holding;
    const held = scene.tray.find(isTokenOfHolding);
    scene.holding.visible = !!held && !state.isDone;
    if (held) scene.holding.position.set(held.group.position.x, 0.12, held.group.position.z);
  };

  /** Sends tile `id` to its slot (or home) with a short glide. */
  const placeTiles = () => {
    const glideTile = (tile: Tile, id: string) => {
      const slot = state.slots.indexOf(id);
      const to = slot >= 0 ? scene.spots.slots[slot].clone().setY(0.05) : tile.home;
      void tween.to(tile.group.position, { x: to.x, y: to.y, z: to.z }, 0.25, EASE.outCubic);
    };
    return scene.tiles.forEach(glideTile);
  };

  const courierRun = async () => {
    const { position } = scene.courier;
    const { courierHome: home, courierWork: work } = scene.spots;
    await tween.to(position, { x: home.x, z: home.z }, 0.2);
    await tween.to(position, { x: work.x, z: work.z }, 0.35, EASE.inOutCubic);
  };

  const start = (index: number) => {
    const task = specification.tasks[index];
    Object.assign(state, {
      task: index,
      holding: null,
      small: [],
      big: [],
      reading: [],
      slots: [null, null, null],
      isBusy: false,
    });
    scene.setPrompt(promptOf(specification, task, labels), task.kind === "argue");
    placeTiles();
    refresh();
    hud();
    if (!includes(state.seen, task.kind)) {
      state.seen = [...state.seen, task.kind];
      toast(hintOf(task.kind));
    }
    if (task.kind === "argue" || task.kind === "judge") return;
    scene.crate.group.scale.setScalar(0.01);
    const popCrate = () => tween.to(scene.crate.group.scale, { x: 1, y: 1, z: 1 }, 0.3, EASE.outBack);
    void courierRun().then(popCrate);
  };

  /** After a finished task: a short pause, then the next task or the win. */
  const advance = async () => {
    state.isBusy = true;
    await tween.wait(0.6);
    if (!alive() || state.isDone) return;
    if (state.task + 1 >= specification.tasks.length) return win(scene.spots.rug.clone().setY(1));
    start(state.task + 1);
  };

  const codeOf = (task: TaskSpecification) =>
    task.kind === "unpack" ? codeText(specification, task.from, task.pair, labels) : "";

  return { current, start, advance, refresh, placeTiles, readingText, codeOf };
}

export type Tasks = ReturnType<typeof createTasks>;
