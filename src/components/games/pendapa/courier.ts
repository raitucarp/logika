import { includes, isEqual, without } from "lodash-es";
import { P, match } from "ts-pattern";
import type { BasketId } from "./crate";
import type { Ctx, Outcome } from "./outcome";
import { decode, encode, normBox, sameBox, sortDest } from "./rules";
import type { Tasks } from "./tasks";
import { boxText, destText, fill, msgText, nameOf, scribeName, scribeRule, sortWhy } from "./text";
import type { Coding, Station } from "./types";

/** Courier work: packing boxes, reading boxes, routing unlabelled boxes, ruling on proposals. */
export function createCourier(context: Ctx, out: Outcome, tasks: Tasks) {
  const { advance, current, refresh, codeOf } = tasks;
  const { fly, toast, hud, cheer, mistake, chain } = out;
  const { spec, labels, scene, state, stage, alive } = context;
  const idle = () => !state.isBusy && !state.isDone;
  const matTop = () => scene.spots.mat.clone().setY(0.4);
  const destPoint = (station: Station) =>
    station === "kiri" || station === "kanan" ? (scene.scribes.get(station)?.lid() ?? scene.spots.station[station].clone()) : scene.spots.station[station].clone().setY(0.5);
  const inks: Partial<Record<Station, string>> = { kiri: stage.palette.nila, kanan: stage.palette.soga };
  const inkOf = (station: Station) => inks[station] ?? stage.palette.inkSoft;

  /** The box leaves the mat for a station; scribes stack it on their chest. */
  const send = async (station: Station) => {
    state.isBusy = true;
    scene.crate.hide();
    await fly(matTop(), destPoint(station), inkOf(station));
    if (!alive()) return;
    if (station === "kiri" || station === "kanan") scene.scribes.get(station)?.addFiled();
    await advance();
  };

  const tapToken = (id: string) => {
    const task = current();
    if (!idle() || !task) return;
    if (task.kind === "pack") {
      state.holding = id;
      toast(fill(labels.toastHold, { x: nameOf(spec, id) }));
      hud();
      return refresh();
    }
    if (task.kind !== "unpack" || state.reading.length >= 2) return toast(labels.toastNotNow);
    state.reading = [...state.reading, id];
    refresh();
    if (state.reading.length < 2) return;
    const vars = { scribe: scribeName(task.from, labels), code: codeOf(task), box: boxText(spec, encode(task.from, task.pair), labels) };
    const read = msgText(spec, [state.reading[0], state.reading[1]], labels);
    const isOk = isEqual(state.reading, task.pair);
    if (isOk) cheer(fill(labels.unpackOk, { ...vars, msg: msgText(spec, task.pair, labels) }), matTop());
    else void mistake(fill(labels.unpackWrong, { ...vars, msg: msgText(spec, task.pair, labels), read }));
    void send(task.from);
  };

  const tapBasket = (basketId: BasketId) => {
    const task = current();
    if (!idle() || task?.kind !== "pack") return;
    const list = state[basketId];
    const held = state.holding;
    const vars = { basket: basketId === "small" ? labels.smallName : labels.bigName, x: held ? nameOf(spec, held) : "" };
    const step = match({ held, isHas: !!held && includes(list, held), isFull: list.length >= (basketId === "small" ? 1 : 2) })
      .with({ held: null }, () => ({ next: [], note: list.length ? fill(labels.toastEmptied, vars) : labels.toastNeedToken }))
      .with({ isHas: true }, () => ({ next: without(list, held ?? ""), note: fill(labels.toastTake, vars) }))
      .with({ isFull: true }, () => (basketId === "small" ? { next: [held ?? ""], note: null } : { next: list, note: fill(labels.toastFull, vars) }))
      .otherwise(() => ({ next: [...list, held ?? ""], note: null }));
    state[basketId] = step.next;
    const isSame = state.small.length > 0 && sameBox([state.small], [state.big]);
    const filled = fill(isSame ? labels.toastSame : labels.toastPut, { ...vars, box: boxText(spec, normBox([state.small, state.big]), labels) });
    toast(step.note ?? filled);
    refresh();
  };

  const deliver = (to: Coding) => {
    const task = current();
    if (task?.kind !== "pack") return;
    const box = normBox([state.small, state.big]);
    const read = decode(box, to);
    const vars = { scribe: scribeName(to, labels), box: boxText(spec, box, labels), msg: msgText(spec, task.pair, labels), rule: scribeRule(to, labels) };
    if (box.length === 0) return toast(labels.packEmpty);
    if (to !== task.to) return void mistake(fill(labels.packWrongScribe, { want: scribeName(task.to, labels), got: vars.scribe }));
    if (!read) return void mistake(fill(labels.packNotCode, vars));
    if (!sameBox(box, encode(to, task.pair))) return void mistake(fill(labels.packWrongBox, { ...vars, read: msgText(spec, read, labels) }));
    cheer(fill(labels.packOk, vars), matTop());
    void send(to);
  };

  const route = (station: Station) => {
    const task = current();
    if (task?.kind !== "sort") return;
    const box = normBox(task.box);
    const dest = sortDest(spec, box);
    if (station === dest) cheer(fill(labels.sortOk, { box: boxText(spec, box, labels), dest: destText(spec, dest, labels) }), matTop());
    else void mistake(sortWhy(spec, box, dest, labels));
    void send(dest);
  };

  const rule = (station: Station) => {
    const task = current();
    if (task?.kind !== "judge") return;
    const isOk = station === task.verdict;
    const at = scene.grand?.top() ?? matTop();
    state.isBusy = true;
    if (isOk) cheer(fill(labels.judgeOk, { why: task.why }), at);
    else void mistake(fill(labels.judgeWrong, { why: task.why }));
    const show = !isOk && station === "terima" && task.chain ? chain(task.chain, at) : Promise.resolve();
    void show.then(() => advance());
  };

  const tapStation = (station: Station) => {
    const task = current();
    if (!idle() || !task) return;
    match({ kind: task.kind, st: station })
      .with({ kind: "pack", st: P.union("kiri", "kanan") }, ({ st: c }) => deliver(c))
      .with({ kind: "sort", st: P.union("kiri", "kanan", "both", "tolak") }, ({ st: s }) => route(s))
      .with({ kind: "judge", st: P.union("terima", "tolak") }, ({ st: s }) => rule(s))
      .otherwise(() => toast(labels.toastNotNow));
  };

  return { tapToken, tapBasket, tapStation };
}
