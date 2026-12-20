import type * as THREE from "three";
import { P, match } from "ts-pattern";
import type { createArgue } from "./argue";
import type { createCourier } from "./courier";
import type { Context, Outcome } from "./outcome";
import { objectById } from "./rules";
import { sameTarget, type Target } from "./state";
import type { Tasks } from "./tasks";
import type { Labels, Station } from "./types";
import { constant } from "lodash-es";
import type { BasketId } from "./crate";
import type { makeTrayToken } from "./tokens";

interface WhenTokenTappedInput {
  token: string;
}

interface WhenBasketTappedInput {
  basket: BasketId;
}

interface WhenStationTappedInput {
  station: Station;
}

interface WhenTileTappedInput {
  tile: string;
}

interface WhenSlotTappedInput {
  slot: number;
}

type TrayToken = ReturnType<typeof makeTrayToken>;

interface Dependencies {
  readonly context: Context;
  readonly out: Outcome;
  readonly tasks: Tasks;
  readonly courier: ReturnType<typeof createCourier>;
  readonly argue: ReturnType<typeof createArgue>;
}

const stationNote = ({ hoverKiri, hoverKanan, hoverBench, hoverTolak, hoverTerima }: Labels) => ({
  kiri: hoverKiri,
  kanan: hoverKanan,
  both: hoverBench,
  tolak: hoverTolak,
  terima: hoverTerima,
});

/** Routes clicks to the right action and shows hover help (long explanations live here, not in toasts). */
export function createController({ context, out, tasks, courier, argue }: Dependencies) {
  const { specification, labels, scene, state } = context;

  const tap = (target: Target | null) => {
    if (state.isDone) return;
    const whenTokenTapped = ({ token }: WhenTokenTappedInput) => courier.tapToken(token);
    const whenBasketTapped = ({ basket }: WhenBasketTappedInput) => courier.tapBasket(basket);
    const whenStationTapped = ({ station }: WhenStationTappedInput) => courier.tapStation(station);
    const whenTileTapped = ({ tile }: WhenTileTappedInput) => argue.tapTile(tile);
    const whenSlotTapped = ({ slot }: WhenSlotTappedInput) => argue.tapSlot(slot);
    const whenGong = () => argue.tapGong();
    match(target ?? {})
      .with({ token: P.string }, whenTokenTapped)
      .with({ basket: P.string }, whenBasketTapped)
      .with({ station: P.string }, whenStationTapped)
      .with({ tile: P.string }, whenTileTapped)
      .with({ slot: P.number }, whenSlotTapped)
      .with({ gong: true }, whenGong)
      .otherwise(constant(undefined));
  };

  const noteOf = (target: Target): string | null => {
    const whenTokenNote = ({ token }: WhenTokenTappedInput) => objectById(specification, token)?.note ?? null;
    const whenBasketNote = ({ basket }: WhenBasketTappedInput) =>
      basket === "small" ? labels.hoverSmall : labels.hoverBig;
    const whenStationNote = ({ station }: WhenStationTappedInput) => stationNote(labels)[station];
    const whenTileNote = ({ tile }: WhenTileTappedInput) => argue.tileNote(tile);
    return match(target)
      .with({ token: P.string }, whenTokenNote)
      .with({ basket: P.string }, whenBasketNote)
      .with({ station: P.string }, whenStationNote)
      .with({ tile: P.string }, whenTileNote)
      .with({ gong: true }, constant(labels.hoverGong))
      .with({ grand: true }, constant(labels.hoverGrand))
      .otherwise(constant(null));
  };

  const where = (target: Target): THREE.Vector3 | null => {
    const whenTokenPlace = ({ token }: WhenTokenTappedInput) => {
      const isToken = ({ group }: TrayToken) => group.userData.token === token;
      return scene.tray.find(isToken)?.group.position ?? null;
    };
    const whenStationPlace = ({ station }: WhenStationTappedInput) => scene.spots.station[station];
    const whenTilePlace = ({ tile }: WhenTileTappedInput) => scene.tiles.get(tile)?.group.position ?? null;
    const whenSlotPlace = ({ slot }: WhenSlotTappedInput) => scene.spots.slots[slot] ?? null;
    return match(target)
      .with({ token: P.string }, whenTokenPlace)
      .with({ basket: P.string }, constant(scene.spots.rug))
      .with({ station: P.string }, whenStationPlace)
      .with({ tile: P.string }, whenTilePlace)
      .with({ slot: P.number }, whenSlotPlace)
      .with({ gong: true }, constant(scene.spots.gong))
      .with({ grand: true }, constant(scene.spots.grand))
      .otherwise(constant(null));
  };

  const placeMarker = () => {
    const at = state.hover ? where(state.hover) : null;
    scene.hover.visible = !!at && !state.isDone;
    if (at) scene.hover.position.set(at.x, 0.1, at.z);
    const isBig = !!state.hover?.station || !!state.hover?.basket || !!state.hover?.grand;
    scene.hover.scale.setScalar(isBig ? 1.7 : 1);
  };

  /** Hover moves the marker; reaching something new explains it (unless feedback is still showing). */
  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    placeMarker();
    const note = target ? noteOf(target) : null;
    if (note && !state.isBusy && state.elapsed >= state.quietUntil) {
      out.toast(note);
      state.quietUntil = state.elapsed + 0.6;
    }
  };

  /** Puts the held tray token back. */
  const drop = () => {
    state.holding = null;
    tasks.refresh();
    out.hud();
  };

  return { tap, hoverAt, placeMarker, drop };
}

export type Controller = ReturnType<typeof createController>;
