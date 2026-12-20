import { isEqual } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Context, Outcome } from "./outcome";
import { encode, normalizedBox, sortDestination } from "./rules";
import type { Tasks } from "./tasks";
import { boxText, destinationText, fill, messageText, nameOf, scribeName, sortWhy } from "./text";
import type { Station } from "./types";
import { createBasketWork } from "./basket-work";

interface PackTap {
  station: "kiri" | "kanan";
}

interface SortTap {
  station: "kiri" | "kanan" | "both" | "tolak";
}

interface JudgeTap {
  station: "tolak" | "terima";
}

/** Courier work: packing boxes, reading boxes, routing unlabelled boxes, ruling on proposals. */
export function createCourier(context: Context, out: Outcome, tasks: Tasks) {
  const { advance, current, refresh, codeOf } = tasks;
  const { fly, toast, hud, cheer, mistake, chain } = out;
  const { specification, labels, scene, state, stage, alive } = context;
  const idle = () => !state.isBusy && !state.isDone;
  const materialTop = () => scene.spots.rug.clone().setY(0.4);
  const destinationPoint = (station: Station) =>
    station === "kiri" || station === "kanan"
      ? (scene.scribes.get(station)?.lid() ?? scene.spots.station[station].clone())
      : scene.spots.station[station].clone().setY(0.5);
  const inks: Partial<Record<Station, string>> = { kiri: stage.palette.nila, kanan: stage.palette.soga };
  const inkOf = (station: Station) => inks[station] ?? stage.palette.inkSoft;

  /** The box leaves the mat for a station; scribes stack it on their chest. */
  const send = async (station: Station) => {
    state.isBusy = true;
    scene.crate.hide();
    await fly(materialTop(), destinationPoint(station), inkOf(station));
    if (!alive()) return;
    if (station === "kiri" || station === "kanan") scene.scribes.get(station)?.addFiled();
    await advance();
  };

  const tapToken = (id: string) => {
    const task = current();
    if (!idle() || !task) return;
    if (task.kind === "pack") {
      state.holding = id;
      toast(fill(labels.toastHold, { x: nameOf(specification, id) }));
      hud();
      return refresh();
    }
    if (task.kind !== "unpack" || state.reading.length >= 2) return toast(labels.toastNotNow);
    state.reading = [...state.reading, id];
    refresh();
    if (state.reading.length < 2) return;
    const variables = {
      scribe: scribeName(task.from, labels),
      code: codeOf(task),
      box: boxText(specification, encode(task.from, task.pair), labels),
    };
    const read = messageText(specification, [state.reading[0], state.reading[1]], labels);
    const isOk = isEqual(state.reading, task.pair);
    if (isOk)
      cheer(fill(labels.unpackOk, { ...variables, msg: messageText(specification, task.pair, labels) }), materialTop());
    else
      void mistake(
        fill(labels.unpackWrong, { ...variables, msg: messageText(specification, task.pair, labels), read })
      );
    void send(task.from);
  };
  const { tapBasket, deliver } = createBasketWork({
    current,
    idle,
    state,
    labels,
    specification,
    toast,
    refresh,
    mistake,
    cheer,
    materialTop,
    send,
  });

  const route = (station: Station) => {
    const task = current();
    if (task?.kind !== "sort") return;
    const box = normalizedBox(task.box);
    const destination = sortDestination(specification, box);
    if (station === destination)
      cheer(
        fill(labels.sortOk, {
          box: boxText(specification, box, labels),
          dest: destinationText(specification, destination, labels),
        }),
        materialTop()
      );
    else void mistake(sortWhy(specification, box, destination, labels));
    void send(destination);
  };

  const rule = (station: Station) => {
    const task = current();
    if (task?.kind !== "judge") return;
    const isOk = station === task.verdict;
    const at = scene.grand?.top() ?? materialTop();
    state.isBusy = true;
    if (isOk) cheer(fill(labels.judgeOk, { why: task.why }), at);
    else void mistake(fill(labels.judgeWrong, { why: task.why }));
    const show = !isOk && station === "terima" && task.chain ? chain(task.chain, at) : Promise.resolve();
    const advanceForRule = () => advance();
    void show.then(advanceForRule);
  };

  const tapStation = (station: Station) => {
    const task = current();
    if (!idle() || !task) return;
    const whenPacking = ({ station: coding }: PackTap) => deliver(coding);
    const whenSorting = ({ station: destination }: SortTap) => route(destination);
    const whenJudging = ({ station: verdict }: JudgeTap) => rule(verdict);
    const otherwiseNotNow = () => toast(labels.toastNotNow);
    match({ kind: task.kind, station })
      .with({ kind: "pack", station: P.union("kiri", "kanan") }, whenPacking)
      .with({ kind: "sort", station: P.union("kiri", "kanan", "both", "tolak") }, whenSorting)
      .with({ kind: "judge", station: P.union("terima", "tolak") }, whenJudging)
      .otherwise(otherwiseNotNow);
  };

  return { tapToken, tapBasket, tapStation };
}
