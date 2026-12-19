import * as THREE from "three";
import { includes, map } from "lodash-es";
import { burst, floatText, shake } from "../engine";
import type { GameEvent, IsoStage, Tweener } from "../engine";
import { heightOf, need, starsFor } from "./rules";
import { unadded, unburned, type RoundInfo } from "./round";
import type { Scene } from "./scene";
import { hudItems, phaseFor, type SessionState } from "./state";
import { fill, kindName } from "./text";
import type { Labels, Spec } from "./types";

export interface FlowDeps {
  readonly stage: IsoStage;
  readonly tween: Tweener;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly scene: Scene;
  readonly state: SessionState;
  readonly infos: RoundInfo[];
  readonly emit: (gameEvent: GameEvent) => void;
  readonly refresh: () => void;
  readonly alive: () => boolean;
}

/** Rounds, the ledger (burning and carving diagonal slips), the gong, penalties and how a level ends. */
export function createFlow(deps: FlowDeps) {
  const { stage, tween, spec, labels, scene, state, infos, emit, refresh, alive } = deps;
  const { palette } = stage;
  const info = () => infos[state.round] ?? infos[0];
  const toast = (text: string, tone: "good" | "bad" | "info") => emit({ type: "toast", text, tone });
  const hud = () => emit({ type: "hud", items: hudItems(spec, info(), state, labels) });
  const sync = () => {
    hud();
    refresh();
  };
  const at = (node: THREE.Object3D, y: number) => node.getWorldPosition(new THREE.Vector3()).setY(y);

  const lose = async (reason: string, wait = 0.8) => {
    if (state.isDone) return;
    Object.assign(state, { isDone: true, held: null });
    sync();
    await tween.wait(wait);
    if (alive()) emit({ type: "lose", reason });
  };

  /** A mistake costs one blessing; the level is lost when they run out. */
  const penalize = (why: string) => {
    Object.assign(state, { mistakes: state.mistakes + 1, blessings: state.blessings - 1, held: null });
    shake(stage, 0.1, 0.3);
    toast(why, "bad");
    sync();
    if (state.blessings <= 0) void lose(fill(labels.loseBlessings, { why }), 1.2);
  };

  const intro = () => {
    const round = info();
    const extra = state.phase === "strip" ? labels.stripIntro : "";
    toast(fill(labels.roundIntro, { elder: round.spec.elder, kind: kindName(labels, round.spec.kind), extra }), "info");
  };

  const openRound = (index: number) => {
    const info = infos[index];
    Object.assign(state, { round: index, phase: phaseFor(info), placed: {}, slots: {}, held: null, burned: [], added: [], hover: null, isBusy: false });
    scene.setRound(info);
    scene.dropIn();
    sync();
    intro();
  };

  /** The round is settled: the next elder comes, or the level is won. */
  const settle = async () => {
    state.isBusy = true;
    state.phase = "settled";
    sync();
    const hasMore = state.round + 1 < infos.length;
    await tween.wait(hasMore ? 1.5 : 0.7);
    if (!alive() || state.isDone) return;
    if (hasMore) return openRound(state.round + 1);
    state.isDone = true;
    const stars = starsFor(state.mistakes, state.low === state.built);
    emit({ type: "win", stars, note: fill(labels.winNote, { mistakes: state.mistakes, low: state.low, built: state.built }) });
  };

  /** Every stone stands: count the terraces, then carve diagonals (close rounds) or settle. */
  const finishBuild = () => {
    const round = info();
    const height = heightOf(state.placed);
    const isLow = round.par !== null && height <= round.par;
    Object.assign(state, { built: state.built + 1, low: state.low + (isLow ? 1 : 0), held: null });
    scene.layer.stones.forEach(({ group }) => burst(stage, at(group, group.position.y + 1), palette.gold, 8));
    const verdict = fill(isLow ? labels.roundLow : labels.roundTall, { h: height, par: round.par ?? height });
    if (round.spec.ledger !== "close") {
      toast(verdict, isLow ? "good" : "info");
      return void settle();
    }
    state.phase = "close";
    toast(`${verdict} ${labels.closeIntro}`, "info");
    sync();
  };

  const gong = () => {
    const round = info();
    if (state.isBusy || state.isDone) return;
    if (state.phase !== "build") return toast(state.phase === "strip" ? labels.needStrip : labels.needClose, "info");
    scene.gong.strike();
    if (!round.isImpossible) return penalize(fill(labels.gongWrong, { hint: round.spec.hint ?? "" }));
    floatText(stage, at(scene.gong.group, 2.2), labels.floatGong, palette.soga);
    burst(stage, at(scene.gong.group, 1.2), palette.soga, 18);
    toast(fill(labels.gongRight, { why: round.spec.why ?? "" }), "good");
    void settle();
  };

  /** Strip rounds: a diagonal slip burns (R ∖ Id); any other slip must stay. */
  const burn = (index: number) => {
    const round = info();
    const slip = round.slips[index];
    if (!slip || state.isBusy || state.isDone || includes(state.burned, index)) return;
    const [x, y] = map(slip.pair, round.label);
    if (slip.kind !== "diag") return penalize(fill(labels.burnWrong, { x, y }));
    state.burned = [...state.burned, index];
    const isDone = unburned(round, state.burned).length === 0;
    if (isDone) state.phase = "build";
    toast(isDone ? labels.stripDone : fill(labels.burnOk, { x }), "good");
    sync();
  };

  /** Close rounds: a diagonal slip is carved in (R ∪ Id); a decoy breaks the order. */
  const carve = (index: number) => {
    const round = info();
    const slip = round.basket[index];
    if (!slip || state.isBusy || state.isDone || includes(state.added, index)) return;
    const [x, y] = map(slip.pair, round.label);
    if (slip.kind !== "diag") return penalize(fill(need(round.order, slip.pair[0], slip.pair[1]) === "above" ? labels.addReverse : labels.addFree, { x, y }));
    state.added = [...state.added, index];
    if (unadded(round, state.added).length > 0) {
      toast(fill(labels.addOk, { x }), "good");
      return sync();
    }
    toast(labels.closeDone, "good");
    floatText(stage, at(scene.lontar.title, scene.lontar.title.position.y + 0.3), labels.floatOk, palette.nila);
    void settle();
  };

  return { toast, hud, sync, info, lose, penalize, intro, openRound, finishBuild, gong, burn, carve };
}

export type Flow = ReturnType<typeof createFlow>;
