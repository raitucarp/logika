import type * as THREE from "three";
import { forEach } from "lodash-es";
import { match } from "ts-pattern";
import { GOLD } from "./equ-feast-props";
import { stackSpot } from "./equ-feast-layout";
import type { DinerRig, FeastRig } from "./equ-feast-scene";

export interface FeastView {
  /** Kobokan Inaq Sinah has been asked to set down (she walks them out one by one). */
  laid: number;
  picked: number | null;
  hovered: number | null;
}

/** Seconds between two kobokan, how fast she walks and bowls grow, and how far outside a diner she stands. */
const LAY_GAP = 0.34;
const WALK = 0.09;
const GROW = 0.18;
const OUTSIDE = 0.5;
/** Label tints (the labels are cream, so a tint colours their paper): idle, served, left out, pointed at. */
const TINT = { idle: 0xffffff, served: 0xb5ece2, lacking: 0xffbfae, hot: 0xffe08a };

/** How many kobokan can be set at all: one per diner while the nampan lasts (the endless basket never ends). */
export const layable = (rig: FeastRig) => (rig.spec.endless ? rig.spec.diners : Math.min(rig.spec.diners, rig.spec.plates));

function walkServer(rig: FeastRig) {
  const home = stackSpot(rig.spec.endless, rig.spec.diners);
  const seat = rig.shown > 0 ? rig.diners[rig.shown - 1].seat : null;
  const goalAng = seat ? seat.angle : Math.atan2(home.z, home.x + 0.35);
  const goalRad = seat ? seat.radius + OUTSIDE : Math.hypot(home.x + 0.35, home.z);
  rig.ang += (goalAng - rig.ang) * WALK;
  rig.rad += (goalRad - rig.rad) * WALK;
  const c = Math.cos(rig.ang);
  const s = Math.sin(rig.ang);
  rig.server.group.position.set(rig.rad * c, 0, rig.rad * s);
  rig.server.group.rotation.y = Math.atan2(-c, -s);
  rig.server.held.visible = rig.spec.endless || rig.shown < rig.spec.plates;
}

function paintDiner(d: DinerRig, i: number, rig: FeastRig, view: FeastView, finished: boolean, elapsed: number) {
  const served = i < rig.shown;
  const lacking = finished && !served;
  const hot = view.hovered === i || view.picked === i;
  d.s += ((served ? 1 : 0) - d.s) * GROW;
  d.bowl.group.scale.setScalar(Math.max(0.001, d.s));
  d.bowl.glow.emissiveIntensity = i === rig.shown - 1 ? 0.7 + 0.5 * Math.sin(elapsed * 5) : 0.6;
  d.pick.visible = hot;
  d.lack.visible = lacking;
  d.shirt.emissive.setHex(GOLD);
  d.shirt.emissiveIntensity = view.hovered === i ? 0.3 : 0;
  const tint = match({ hot, served, lacking })
    .with({ hot: true }, () => TINT.hot)
    .with({ lacking: true }, () => TINT.lacking)
    .with({ served: true }, () => TINT.served)
    .otherwise(() => TINT.idle);
  const show = (s: THREE.Sprite | null, on: boolean) => {
    if (!s) return;
    s.visible = on;
    (s.material as THREE.SpriteMaterial).color.setHex(tint);
  };
  show(d.label, !(rig.spec.endless && served));
  show(d.done, rig.spec.endless && served);
}

/** One frame: Inaq Sinah walks the circle setting one kobokan right of each plate, cords glow, and what is left over shows. */
export function stepFeast(rig: FeastRig | null, view: FeastView, elapsed: number) {
  if (!rig) return;
  const goal = Math.min(view.laid, layable(rig));
  rig.shown = goal < rig.shown ? goal : rig.shown;
  if (rig.shown < goal && elapsed - rig.lastLay > LAY_GAP) {
    rig.shown += 1;
    rig.lastLay = elapsed;
  }
  const finished = !rig.spec.endless && goal >= layable(rig) && rig.shown >= goal;
  walkServer(rig);
  forEach(rig.diners, (d, i) => paintDiner(d, i, rig, view, finished, elapsed));
  const left = rig.spec.endless ? rig.stack.bowls.length : rig.spec.plates - rig.shown;
  forEach(rig.stack.bowls, (b, k) => {
    b.visible = k < left;
  });
  rig.stackRing.visible = finished && left > 0;
  rig.stackRing.scale.setScalar(1 + 0.06 * Math.sin(elapsed * 4));
}
