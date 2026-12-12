import * as THREE from "three";
import { includes, isEqual, without } from "lodash-es";
import { P, match } from "ts-pattern";
import type { BasketId } from "./crate";
import { MAT, STATION_AT } from "./layout";
import type { Ctx, Outcome } from "./outcome";
import { decode, encode, normBox, sameBox, sortDest } from "./rules";
import type { Tasks } from "./tasks";
import { boxText, destText, fill, msgText, nameOf, scribeName, scribeRule, sortWhy } from "./text";
import type { Coding, Station } from "./types";

/** Courier work: packing boxes, reading boxes, routing unlabelled boxes, ruling on proposals. */
export function createCourier(ctx: Ctx, out: Outcome, tasks: Tasks) {
  const { spec, labels, scene, state, stage } = ctx;
  const idle = () => !state.busy && !state.done;
  const matTop = () => new THREE.Vector3(MAT.x, 0.4, MAT.z);
  const destPoint = (st: Station) =>
    st === "kiri" || st === "kanan" ? (scene.scribes.get(st)?.lid() ?? STATION_AT[st].clone()) : STATION_AT[st].clone().setY(0.5);
  const inks: Partial<Record<Station, string>> = { kiri: stage.palette.nila, kanan: stage.palette.soga };
  const inkOf = (st: Station) => inks[st] ?? stage.palette.inkSoft;

  /** The box leaves the mat for a station; scribes stack it on their chest. */
  const send = async (st: Station) => {
    state.busy = true;
    scene.crate.hide();
    await out.fly(matTop(), destPoint(st), inkOf(st));
    if (!ctx.alive()) return;
    if (st === "kiri" || st === "kanan") scene.scribes.get(st)?.addFiled();
    await tasks.advance();
  };

  const tapToken = (id: string) => {
    const t = tasks.current();
    if (!idle() || !t) return;
    if (t.kind === "pack") {
      state.holding = id;
      out.toast(fill(labels.toastHold, { x: nameOf(spec, id) }));
      out.hud();
      return tasks.refresh();
    }
    if (t.kind !== "unpack" || state.reading.length >= 2) return out.toast(labels.toastNotNow);
    state.reading = [...state.reading, id];
    tasks.refresh();
    if (state.reading.length < 2) return;
    const vars = { scribe: scribeName(t.from, labels), code: tasks.codeOf(t), box: boxText(spec, encode(t.from, t.pair), labels) };
    const read = msgText(spec, [state.reading[0], state.reading[1]] as [string, string], labels);
    const ok = isEqual(state.reading, t.pair);
    if (ok) out.cheer(fill(labels.unpackOk, { ...vars, msg: msgText(spec, t.pair, labels) }), matTop());
    else void out.mistake(fill(labels.unpackWrong, { ...vars, msg: msgText(spec, t.pair, labels), read }));
    void send(t.from);
  };

  const tapBasket = (b: BasketId) => {
    const t = tasks.current();
    if (!idle() || t?.kind !== "pack") return;
    const list = state[b];
    const held = state.holding;
    const vars = { basket: b === "small" ? labels.smallName : labels.bigName, x: held ? nameOf(spec, held) : "" };
    const step = match({ held, has: !!held && includes(list, held), full: list.length >= (b === "small" ? 1 : 2) })
      .with({ held: null }, () => ({ next: [] as string[], note: list.length ? fill(labels.toastEmptied, vars) : labels.toastNeedToken }))
      .with({ has: true }, () => ({ next: without(list, held ?? ""), note: fill(labels.toastTake, vars) }))
      .with({ full: true }, () => (b === "small" ? { next: [held ?? ""], note: null } : { next: list, note: fill(labels.toastFull, vars) }))
      .otherwise(() => ({ next: [...list, held ?? ""], note: null as string | null }));
    state[b] = step.next;
    const same = state.small.length > 0 && sameBox([state.small], [state.big]);
    const filled = fill(same ? labels.toastSame : labels.toastPut, { ...vars, box: boxText(spec, normBox([state.small, state.big]), labels) });
    out.toast(step.note ?? filled);
    tasks.refresh();
  };

  const deliver = (to: Coding) => {
    const t = tasks.current();
    if (t?.kind !== "pack") return;
    const box = normBox([state.small, state.big]);
    const read = decode(box, to);
    const vars = { scribe: scribeName(to, labels), box: boxText(spec, box, labels), msg: msgText(spec, t.pair, labels), rule: scribeRule(to, labels) };
    if (box.length === 0) return out.toast(labels.packEmpty);
    if (to !== t.to) return void out.mistake(fill(labels.packWrongScribe, { want: scribeName(t.to, labels), got: vars.scribe }));
    if (!read) return void out.mistake(fill(labels.packNotCode, vars));
    if (!sameBox(box, encode(to, t.pair))) return void out.mistake(fill(labels.packWrongBox, { ...vars, read: msgText(spec, read, labels) }));
    out.cheer(fill(labels.packOk, vars), matTop());
    void send(to);
  };

  const route = (st: Station) => {
    const t = tasks.current();
    if (t?.kind !== "sort") return;
    const box = normBox(t.box);
    const dest = sortDest(spec, box);
    if (st === dest) out.cheer(fill(labels.sortOk, { box: boxText(spec, box, labels), dest: destText(spec, dest, labels) }), matTop());
    else void out.mistake(sortWhy(spec, box, dest, labels));
    void send(dest);
  };

  const rule = (st: Station) => {
    const t = tasks.current();
    if (t?.kind !== "judge") return;
    const ok = st === t.verdict;
    const at = scene.grand?.top() ?? matTop();
    state.busy = true;
    if (ok) out.cheer(fill(labels.judgeOk, { why: t.why }), at);
    else void out.mistake(fill(labels.judgeWrong, { why: t.why }));
    const show = !ok && st === "terima" && t.chain ? out.chain(t.chain, at) : Promise.resolve();
    void show.then(() => tasks.advance());
  };

  const tapStation = (st: Station) => {
    const t = tasks.current();
    if (!idle() || !t) return;
    match({ kind: t.kind, st })
      .with({ kind: "pack", st: P.union("kiri", "kanan") }, ({ st: c }) => deliver(c))
      .with({ kind: "sort", st: P.union("kiri", "kanan", "both", "tolak") }, ({ st: s }) => route(s))
      .with({ kind: "judge", st: P.union("terima", "tolak") }, ({ st: s }) => rule(s))
      .otherwise(() => out.toast(labels.toastNotNow));
  };

  return { tapToken, tapBasket, tapStation };
}
