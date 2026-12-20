import { find, forEach } from "lodash-es";
import type { PairingAlternativeRower } from "@/data/schema/pairing-alt-lab";
import { sitterAt } from "./pairing-alternative-math";
import type { JalurRig, SeatRig } from "./pairing-alternative-jalur-scene";
import type * as THREE from "three";

export type JalurMode = "h" | "j";

export interface JalurView {
  readonly mode: JalurMode;
  /** The seat Sari called, or null. */
  readonly called: number | null;
  /** Grows by one with every call, so Sari drums even when the same seat is called twice. */
  readonly callId: number;
  /** Text of the floating tag over an empty seat. */
  readonly emptyTag: string;
}

const EASE = 0.1;
const LIFT = 0.14;
const EMPTY_BACKGROUND = "#f6c9bd";
const SEAT_BACKGROUND = "#f6dd96";

const pairText = ({ first, second }: PairingAlternativeRower) => `⟨${first}, ${second}⟩`;

/** Repaints a seat when the seating changes: the rower's clan colour and hat, or an empty seat with a coral ring. */
function dress(seatRig: SeatRig, mode: JalurMode) {
  const sitter = sitterAt(mode, seatRig.seat);
  const signature = `${mode}|${sitter ? sitter.first : "-"}`;
  if (signature === seatRig.signature) return;
  seatRig.signature = signature;
  seatRig.group.visible = sitter !== null;
  seatRig.hole.visible = sitter === null;
  seatRig.tag.paint(String(seatRig.seat), sitter === null ? EMPTY_BACKGROUND : SEAT_BACKGROUND);
  if (!sitter) return;
  const hat = seatRig.hats[sitter.first % seatRig.hats.length];
  seatRig.body.material = hat.material;
  const setOtherHatVisible = (otherHat: THREE.Mesh) => {
    otherHat.visible = otherHat === hat;
  };
  forEach(seatRig.hats, setOtherHatVisible);
}

/** Moves the floating tag to the called seat and repaints it with the rower's pair, or with "empty". */
function synchronizeCall(rig: JalurRig, view: JalurView) {
  const signature = `${view.mode}|${view.called}`;
  if (signature === rig.callSignature) return;
  rig.callSignature = signature;
  const host = view.called === null ? undefined : find(rig.seats, { seat: view.called });
  rig.call.sprite.visible = Boolean(host);
  if (!host) return;
  const sitter = sitterAt(view.mode, host.seat);
  rig.call.paint(sitter ? pairText(sitter) : view.emptyTag, sitter ? "#1f5c6e" : "#b8432f");
  rig.call.sprite.position.set(host.hit.position.x, 0.78, 0);
}

/** One frame: the boat bobs, rowers paddle, the called rower stands, Sari drums, Ujang dances at the bow. */
export function stepJalur(rig: JalurRig | null, view: JalurView, elapsed: number) {
  if (!rig) return;
  if (view.callId !== rig.lastCall) {
    rig.lastCall = view.callId;
    rig.beatUntil = elapsed + 1.4;
  }
  synchronizeCall(rig, view);
  rig.boat.position.y = Math.sin(elapsed * 1.3) * 0.015;
  rig.boat.rotation.x = Math.sin(elapsed * 0.9) * 0.012;
  const animateRower = (seat: SeatRig) => {
    dress(seat, view.mode);
    const up = view.called === seat.seat && seat.group.visible ? 1 : 0;
    seat.standing += (up - seat.standing) * EASE;
    seat.group.position.y = -0.08 + seat.standing * LIFT;
    const setRotationX = ({ rotation }: THREE.Group) => {
      rotation.x = (-Math.PI / 2) * (1 - seat.standing);
    };
    forEach(seat.legs, setRotationX);
    seat.paddle.rotation.x = Math.sin(elapsed * 2.6 + seat.seat * 0.15) * 0.5 * (1 - seat.standing);
    seat.hole.scale.setScalar(view.called === seat.seat ? 1.15 + 0.15 * Math.sin(elapsed * 6) : 1);
  };
  forEach(rig.seats, animateRower);
  const isFast = elapsed < rig.beatUntil;
  rig.sari.arm.rotation.x = -0.6 + Math.sin(elapsed * (isFast ? 14 : 4)) * (isFast ? 0.7 : 0.3);
  rig.ujang.group.rotation.z = Math.sin(elapsed * 2.2) * 0.12;
  rig.ujang.arm.rotation.z = 1.6 + Math.sin(elapsed * 3.1) * 0.6;
  rig.ujang.group.position.y = 0.02 + Math.abs(Math.sin(elapsed * 2.2)) * 0.03;
}
