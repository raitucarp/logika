import * as THREE from "three";
import { map } from "lodash-es";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeGhost, makeKnot, type GhostView, type KnotView } from "./knots";
import { TEXT } from "./layout";
import type { Plan } from "./look";
import { dropObject, hitBox, label } from "./sprites";
import { makeTwig, type TwigShape, type TwigView } from "./twigs";
import {
  AddGhostBudInput,
  dropObjectForSetGhosts,
  ExtrasState,
  isSpriteChild,
  RemoveTwigHow,
  SOIL,
  waitBeforeWithering,
} from "./board-paths";

export function createBoard(palette: GamePalette, plan: Plan) {
  const { signAt, shown, nameY, tagY, ghostY } = plan;
  const { paper, ink, inkSoft } = palette;
  const { ui } = plan;
  const group = new THREE.Group();
  const knots = new Map<string, KnotView>();
  const twigs = new Map<string, TwigView>();
  const ghosts = new Map<string, GhostView>();
  const extras: ExtrasState = { dots: [], fading: [] };

  const soil = pickable(new THREE.Group(), { soil: true });
  const mound = shadowed(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      makeRisoMaterial({ color: SOIL, halftone: 0.5 })
    )
  );
  mound.scale.y = 0.35;
  soil.add(mound, hitBox(1.6, 0.6, 1.2));
  soil.visible = false;
  soil.userData.pick = false;
  group.add(soil);

  const showSoil = (text: string | null, x = 0) => {
    // Hidden means gone for the picker too (it skips only invisible meshes, not invisible parents).
    soil.visible = text !== null;
    soil.userData.pick = text !== null;
    soil.position.set(x, 0, 0);
    soil.children.filter(isSpriteChild).forEach(dropObject);
    if (!text) return;
    const sign = label(text, { color: paper, background: SOIL, border: ink, size: TEXT.tag * ui });
    sign.position.copy(signAt);
    soil.add(sign);
  };

  const addKnot = (id: string, text: string, at: THREE.Vector3) => {
    const knot = makeKnot(id, shown(id, text), at, palette, ui, { knot: id }, { name: nameY(id), tag: tagY(id) });
    knots.set(id, knot);
    group.add(knot.group);
    return knot;
  };

  const addTwig = (
    key: string,
    [firstVector, secondVector, shape]: [THREE.Vector3, THREE.Vector3, TwigShape],
    isPick = false
  ) => {
    const twig = makeTwig(key, firstVector, secondVector, { ...shape, pick: isPick });
    twigs.set(key, twig);
    group.add(twig.group);
    return twig;
  };

  const removeTwig = (key: string, how: RemoveTwigHow) => {
    const twigView = twigs.get(key);
    twigs.delete(key);
    if (twigView) extras.fading = [...extras.fading, twigView];
    const forgetFallenTwig = () => {
      const isNotTwigView = (candidateTwigView: TwigView) => candidateTwigView !== twigView;
      return void (extras.fading = extras.fading.filter(isNotTwigView));
    };
    return twigView ? twigView.fall(how).then(forgetFallenTwig) : Promise.resolve();
  };

  /** A twig that grows and at once withers (illegal growth). */
  const wither = (path: [THREE.Vector3, THREE.Vector3, TwigShape]) => {
    const twig = makeTwig("wither", ...path);
    group.add(twig.group);
    extras.fading = [...extras.fading, twig];
    const witherTwig = () => twig.fall("wither");
    const forgetWitheredTwig = () => {
      const isNotTwig = (twigView: TwigView) => twigView !== twig;
      return void (extras.fading = extras.fading.filter(isNotTwig));
    };
    return new Promise<void>(waitBeforeWithering).then(witherTwig).then(forgetWitheredTwig);
  };

  const setGhosts = (list: AddGhostBudInput[]) => {
    ghosts.forEach(dropObjectForSetGhosts);
    ghosts.clear();
    const addGhostBud = ({ id, text, at }: AddGhostBudInput) => {
      const view = makeGhost(id, text, at, palette, ui, ghostY(id));
      ghosts.set(id, view);
      group.add(view.group);
    };
    list.forEach(addGhostBud);
  };

  const setDots = (points: THREE.Vector3[]) => {
    extras.dots.forEach(dropObject);
    const createSprite = (point: THREE.Vector3) => {
      const sprite = label("…", { color: inkSoft, background: paper, size: TEXT.knot * ui });
      sprite.position.copy(point);
      group.add(sprite);
      return sprite;
    };
    extras.dots = map(points, createSprite);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    const tickKnot = ({ tick }: KnotView) => tick(deltaSeconds, elapsed);
    knots.forEach(tickKnot);
    const tickTwig = ({ tick }: TwigView) => tick(deltaSeconds);
    twigs.forEach(tickTwig);
    extras.fading.forEach(tickTwig);
  };

  return {
    group,
    knots,
    twigs,
    ghosts,
    soil,
    showSoil,
    addKnot,
    addTwig,
    removeTwig,
    wither,
    setGhosts,
    setDots,
    tick,
  };
}

export type Board = ReturnType<typeof createBoard>;
