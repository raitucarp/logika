import { includes, sortBy, without } from "lodash-es";
import { match } from "ts-pattern";
import { benchText } from "./text";
import { markedSetText, fill } from "./peg-text";
import { noteText } from "./note-text";
import { applyTool, loadWork } from "./work";
import type { Note, Work } from "./work-types";
import type { ToastTone } from "../engine/types";
import type { FlowDependencies } from "./flow-dependencies";
import type { OrderInformation } from "./order";

interface WhenDoneInput {
  work: Work;
  note: Note;
}

export interface OrderMovesContext {
  currentOrder: () => OrderInformation;
  idle: () => boolean;
  state: FlowDependencies["state"];
  lose: (reason: string, wait?: number) => Promise<void>;
  labels: FlowDependencies["labels"];
  scene: FlowDependencies["scene"];
  toast: (text: string, tone: ToastTone) => void;
  penalize: (why: string) => void;
  synchronize: () => void;
}

export const createOrderMoves = ({
  currentOrder,
  idle,
  state,
  lose,
  labels,
  scene,
  toast,
  penalize,
  synchronize,
}: OrderMovesContext) => {
  const chooseTool = (index: number) => {
    const order = currentOrder();
    const tool = order.tools[index];
    if (!tool || !idle()) return;
    if (state.threads <= 0) return void lose(labels.loseEmpty);
    const out = applyTool(order, state.work, tool, state.marked, markedSetText(order, state.marked));
    scene.layer.stations[index]?.bump();
    const whenEmpty = () => toast(labels.needLoad, "info");
    const whenMarkedSetMissing = () => toast(labels.needMarked, "info");
    const whenOnSet = () => penalize(labels.onSet);
    const whenDone = ({ work, note }: WhenDoneInput) => {
      Object.assign(state, {
        history: [...state.history, state.work],
        work,
        uses: state.uses + 1,
        totalUses: state.totalUses + 1,
        threads: state.threads - 1,
      });
      toast(noteText(order, labels, note, state.marked), "info");
      synchronize();
    };
    match(out)
      .with({ kind: "empty" }, whenEmpty)
      .with({ kind: "needA" }, whenMarkedSetMissing)
      .with({ kind: "onSet" }, whenOnSet)
      .with({ kind: "done" }, whenDone)
      .exhaustive();
  };

  const load = (id: string) => {
    const order = currentOrder();
    if (!idle()) return;
    if (order.isClosure) return toast(labels.rackClosure, "info");
    state.history = [...state.history, state.work];
    state.work = loadWork(order, id);
    scene.layer.spools.get(id)?.bump();
    toast(fill(labels.loaded, { s: id, bench: benchText(order, labels, state.work) }), "info");
    synchronize();
  };

  const undo = () => {
    if (!idle()) return;
    scene.urai.bump();
    const previous = state.history[state.history.length - 1];
    if (!previous) return toast(labels.nothingUndo, "info");
    Object.assign(state, { work: previous, history: state.history.slice(0, -1) });
    toast(fill(labels.undone, { bench: benchText(currentOrder(), labels, previous) }), "info");
    synchronize();
  };

  const toggle = (peg: string) => {
    const order = currentOrder();
    if (!idle()) return;
    if (!order.isUsingMarkedSet) return toast(fill(labels.noneMarked, { name: order.name(peg) }), "info");
    const readIndex = (character: string) => order.pegs.indexOf(character);
    state.marked = includes(state.marked, peg) ? without(state.marked, peg) : sortBy([...state.marked, peg], readIndex);
    toast(fill(labels.markedNow, { a: markedSetText(order, state.marked) }), "info");
    synchronize();
  };

  return { chooseTool, load, undo, toggle };
};
