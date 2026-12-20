import * as THREE from "three";
import { compact, forEach, includes, join, map, uniq, without } from "lodash-es";
import { makeBlock, makeMarker, makeRisoMaterial, makeToken, makeTree, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { screenRight } from "./frame";
import { ISLAND_RADIUS, SEA_Y, TEXT } from "./layout";
import { goodsName } from "./state";
import { fill } from "./text";
import type { HarbourSpecification, Labels } from "./types";
import {
  createSign,
  FRONT_DOWN,
  GRASS,
  HarbourView,
  hitVolume,
  NAME_UP,
  RescaleSignInput,
  ROOF_UP,
  SAND,
  tag,
  TALL_NAME,
  UPW,
  WOOD,
} from "./harbour-parts";

export function makeHarbour(specification: HarbourSpecification, labels: Labels, palette: GamePalette): HarbourView {
  const { soga, sage, clay, nila, water, ink, paper } = palette;
  const { tagReady, tagSpring, inVertices, notInVertices } = labels;
  const { id, goods, spring } = specification;
  const group = pickable(new THREE.Group(), { harbour: id });
  const body = new THREE.Group();
  const sand = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(ISLAND_RADIUS, ISLAND_RADIUS + 0.08, 0.2, 18),
      makeRisoMaterial({ color: SAND, halftone: 0.35 })
    )
  );
  sand.position.y = SEA_Y + 0.06;
  const grass = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(ISLAND_RADIUS - 0.1, ISLAND_RADIUS - 0.06, 0.08, 18),
      makeRisoMaterial({ color: GRASS, halftone: 0.4 })
    )
  );
  grass.position.y = SEA_Y + 0.2;
  const house = makeBlock(0.34, 0.26, 0.3, { color: WOOD, halftone: 0.4 }, 0.03);
  house.position.set(-0.08, 0.16, -0.12);
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 4), makeRisoMaterial({ color: soga, halftone: 0.35 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.set(-0.08, 0.55, -0.12);
  const palm = makeTree(sage, clay, 0.75);
  palm.position.set(0.2, 0.16, -0.2);
  body.add(sand, grass, house, roof, palm);
  if (goods) {
    const token = makeToken(goods);
    token.position.set(0.18, 0.16, 0.18);
    body.add(token);
  }
  if (spring) {
    const well = shadowed(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12),
        makeRisoMaterial({ color: nila, emissive: water, emissiveIntensity: 0.4 })
      )
    );
    well.position.set(-0.24, 0.2, 0.16);
    body.add(well);
  }

  const name = tag(id, ink, paper, ink, TEXT.name);
  const ready = specification.ready ? fill(tagReady, { d: specification.ready }) : "";
  const information = compact([goods ? goodsName(labels, goods) : "", ready, spring ? tagSpring : ""]);
  const informationTag = (text: string) => tag(text, paper, nila, ink, TEXT.information);
  const wide = information.length ? [informationTag(join(information, " · "))] : [];
  // Tall screens: a tag of three facts breaks in two lines (the ready day under the rest).
  const tall =
    ready && information.length > 1 ? map([join(without(information, ready), " · "), ready], informationTag) : wide;
  const memberFlag = tag(inVertices, paper, sage, ink, TEXT.flag);
  const absentFlag = tag(notInVertices, paper, soga, ink, TEXT.flag);
  memberFlag.visible = absentFlag.visible = false;
  const ring = makeMarker(nila, 0.6);
  ring.position.y = 0.08;
  ring.visible = false;
  const hit = hitVolume(0.62, 0.8);
  group.add(body, name, memberFlag, absentFlag, ring, hit, ...uniq([...wide, ...tall]));
  group.position.set(specification.at[0], 0, specification.at[1]);
  const signs = map(uniq([name, ...wide, ...tall, memberFlag, absentFlag]), createSign);
  const shown = { information: wide };
  /**
   * The name with the V flag right of it, the tag under them: over the roof,
   * or in front of the island (the signs ignore depth, so they show over the
   * water), moved `shift` screen units sideways when a neighbour is in the
   * way. On `tallScreen`s the name is a little smaller and long tags break.
   * Half heights plus a hair of gap.
   */
  const setUi = (ui: number, isBelow: boolean, shift = 0, isTallScreen = false) => {
    const nameScale = isTallScreen ? TALL_NAME : 1;
    shown.information = isTallScreen ? tall : wide;
    const setSpriteVisible = (sprite: THREE.Sprite) => {
      sprite.visible = includes(shown.information, sprite);
    };
    forEach(uniq([...wide, ...tall]), setSpriteVisible);
    const rescaleSign = ({ sprite, base }: RescaleSignInput) =>
      sprite.scale.copy(base).multiplyScalar(sprite === name ? ui * nameScale : ui);
    forEach(signs, rescaleSign);
    const [halfNameHeight, otherIndex, gap] = [
      (TEXT.name / 2) * ui * nameScale,
      (TEXT.information / 2) * ui,
      0.03 * ui,
    ];
    const at = isBelow
      ? -(FRONT_DOWN + halfNameHeight)
      : Math.max(NAME_UP, ROOF_UP + gap + shown.information.length * (2 * otherIndex + gap) + halfNameHeight);
    name.position.copy(screenRight(shift)).setY(at * UPW);
    const placeInformationSign = ({ position }: THREE.Sprite, index: number) =>
      position
        .copy(screenRight(shift))
        .setY((at - halfNameHeight - gap - otherIndex - index * (2 * otherIndex + gap)) * UPW);
    forEach(shown.information, placeInformationSign);
    const placeFlag = ({ position, scale }: THREE.Sprite) =>
      position.copy(screenRight(shift + (name.scale.x + scale.x) / 2 + gap)).setY(at * UPW);
    forEach([memberFlag, absentFlag], placeFlag);
  };
  setUi(1, false);

  return {
    id,
    group,
    setSelected: (isOn) => (ring.visible = isOn),
    setUi,
    signs: () => [name, ...shown.information],
    flags: [memberFlag, absentFlag],
    setVertexFlag: (state) => {
      memberFlag.visible = state === "in";
      absentFlag.visible = state === "out";
    },
    tick: (elapsed, index) => {
      body.position.y = Math.sin(elapsed * 1.2 + index * 1.3) * 0.012;
    },
  };
}
