import type * as THREE from "three";
import { constant, forEach } from "lodash-es";
import { match } from "ts-pattern";
import { GOLD } from "./equinumerosity-feast-props";
import { stackSpot } from "./equinumerosity-feast-layout";
import type { DinerRig, FeastRig } from "./equinumerosity-feast-scene";

export interface FeastView {
  /** Kobokan Inaq Sinah has been asked to set down (she walks them out one by one). */
  readonly laid: number;
  readonly picked: number | null;
  readonly hovered: number | null;
}

/** Seconds between two kobokan, how fast she walks and bowls grow, and how far outside a diner she stands. */
const LAY_GAP = 0.34;
const WALK = 0.09;
const GROW = 0.18;
const OUTSIDE = 0.5;
/** Label tints (the labels are cream, so a tint colours their paper): idle, served, left out, pointed at. */
const TINT = { idle: 0xffffff, served: 0xb5ece2, lacking: 0xffbfae, hot: 0xffe08a };

/** How many kobokan can be set at all: one per diner while the nampan lasts (the endless basket never ends). */
export const layable = ({ specification }: FeastRig) =>
  specification.isEndless ? specification.diners : Math.min(specification.diners, specification.plates);

function walkServer(rig: FeastRig) {
  const home = stackSpot(rig.specification.isEndless, rig.specification.diners);
  const seat = rig.shown > 0 ? rig.diners[rig.shown - 1].seat : null;
  const goalAngle = seat ? seat.angle : Math.atan2(home.z, home.x + 0.35);
  const goalRadians = seat ? seat.radius + OUTSIDE : Math.hypot(home.x + 0.35, home.z);
  rig.angle += (goalAngle - rig.angle) * WALK;
  rig.radius += (goalRadians - rig.radius) * WALK;
  const cosine = Math.cos(rig.angle);
  const sine = Math.sin(rig.angle);
  rig.server.group.position.set(rig.radius * cosine, 0, rig.radius * sine);
  rig.server.group.rotation.y = Math.atan2(-cosine, -sine);
  rig.server.held.visible = rig.specification.isEndless || rig.shown < rig.specification.plates;
}

function paintDiner(
  diner: DinerRig,
  index: number,
  rig: FeastRig,
  view: FeastView,
  isFinished: boolean,
  elapsed: number
) {
  const isServed = index < rig.shown;
  const isLacking = isFinished && !isServed;
  const isHot = view.hovered === index || view.picked === index;
  diner.bowlScale += ((isServed ? 1 : 0) - diner.bowlScale) * GROW;
  diner.bowl.group.scale.setScalar(Math.max(0.001, diner.bowlScale));
  diner.bowl.glow.emissiveIntensity = index === rig.shown - 1 ? 0.7 + 0.5 * Math.sin(elapsed * 5) : 0.6;
  diner.pick.visible = isHot;
  diner.lack.visible = isLacking;
  diner.shirt.emissive.setHex(GOLD);
  diner.shirt.emissiveIntensity = view.hovered === index ? 0.3 : 0;
  const tint = match({ isHot, isServed, isLacking })
    .with({ isHot: true }, constant(TINT.hot))
    .with({ isLacking: true }, constant(TINT.lacking))
    .with({ isServed: true }, constant(TINT.served))
    .otherwise(constant(TINT.idle));
  const show = (sprite: THREE.Sprite | null, isOn: boolean) => {
    if (!sprite) return;
    sprite.visible = isOn;
    sprite.material.color.setHex(tint);
  };
  show(diner.label, !(rig.specification.isEndless && isServed));
  show(diner.done, rig.specification.isEndless && isServed);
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
  const isFinished = !rig.specification.isEndless && goal >= layable(rig) && rig.shown >= goal;
  walkServer(rig);
  const paintDinerForStepFeast = (diner: DinerRig, index: number) =>
    paintDiner(diner, index, rig, view, isFinished, elapsed);
  forEach(rig.diners, paintDinerForStepFeast);
  const left = rig.specification.isEndless ? rig.stack.bowls.length : rig.specification.plates - rig.shown;
  const setBowlVisible = (bowl: THREE.Group, index: number) => {
    bowl.visible = index < left;
  };
  forEach(rig.stack.bowls, setBowlVisible);
  rig.stackRing.visible = isFinished && left > 0;
  rig.stackRing.scale.setScalar(1 + 0.06 * Math.sin(elapsed * 4));
}
