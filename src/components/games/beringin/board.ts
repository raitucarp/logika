import * as THREE from "three";
import { map } from "lodash-es";
import { makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeGhost, makeKnot, type GhostView, type KnotView } from "./knots";
import { TEXT } from "./layout";
import type { Plan } from "./look";
import { dropObject, hitBox, label } from "./sprites";
import { makeTwig, type TwigShape, type TwigView } from "./twigs";

/**
 * The growing banyan on the board: knots, twigs between them (the trunk and
 * aerial roots reach the soil), pale ghost buds for successors still to
 * grow, "…" marks where growth goes on forever, and the soil mound where a
 * root is planted.
 */

const SOIL = "#6b4a2f";

/** Ends and look of a twig from a lower knot (or the soil, when `from` is null) up to a knot. */
export function twigPath(from: THREE.Vector3 | null, to: THREE.Vector3, bend = 0): [THREE.Vector3, THREE.Vector3, TwigShape] {
  if (!from) return [new THREE.Vector3(to.x, -0.05, 0), to.clone().setY(to.y - 0.2), { radius: 0.17 }];
  const depth = Math.max(0, Math.round((to.y - 0.8) / 1.2));
  return [from.clone().setY(from.y + 0.1), to.clone().setY(to.y - 0.2), { bend, radius: Math.max(0.045, 0.1 - depth * 0.014) }];
}

/** An aerial root hanging from a knot down into the soil beside it. */
export const aerialPath = (at: THREE.Vector3): [THREE.Vector3, THREE.Vector3, TwigShape] => [
  at.clone().add(new THREE.Vector3(0.12, -0.12, 0)),
  new THREE.Vector3(at.x + 0.55, 0.0, 0.2),
  { bend: -0.25, radius: 0.05 },
];

interface ExtrasState {
  dots: THREE.Sprite[];
  fading: TwigView[];
}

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
  const mound = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), makeRisoMaterial({ color: SOIL, halftone: 0.5 })));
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
    soil.children.filter((child) => child instanceof THREE.Sprite).forEach(dropObject);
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

  const addTwig = (key: string, [a, b, shape]: [THREE.Vector3, THREE.Vector3, TwigShape], isPick = false) => {
    const twig = makeTwig(key, a, b, { ...shape, pick: isPick });
    twigs.set(key, twig);
    group.add(twig.group);
    return twig;
  };

  const removeTwig = (key: string, how: "cut" | "wither") => {
    const twigView = twigs.get(key);
    twigs.delete(key);
    if (twigView) extras.fading = [...extras.fading, twigView];
    return twigView ? twigView.fall(how).then(() => void (extras.fading = extras.fading.filter((candidateTwigView) => candidateTwigView !== twigView))) : Promise.resolve();
  };

  /** A twig that grows and at once withers (illegal growth). */
  const wither = (path: [THREE.Vector3, THREE.Vector3, TwigShape]) => {
    const twig = makeTwig("wither", ...path);
    group.add(twig.group);
    extras.fading = [...extras.fading, twig];
    return new Promise<void>((resolve) => setTimeout(resolve, 380)).then(() => twig.fall("wither")).then(() => void (extras.fading = extras.fading.filter((twigView) => twigView !== twig)));
  };

  const setGhosts = (list: { readonly id: string; readonly text: string; readonly at: THREE.Vector3 }[]) => {
    ghosts.forEach(({ group }) => dropObject(group));
    ghosts.clear();
    list.forEach(({ id, text, at }) => {
      const view = makeGhost(id, text, at, palette, ui, ghostY(id));
      ghosts.set(id, view);
      group.add(view.group);
    });
  };

  const setDots = (points: THREE.Vector3[]) => {
    extras.dots.forEach(dropObject);
    extras.dots = map(points, (point) => {
      const sprite = label("…", { color: inkSoft, background: paper, size: TEXT.knot * ui });
      sprite.position.copy(point);
      group.add(sprite);
      return sprite;
    });
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    knots.forEach(({ tick }) => tick(deltaSeconds, elapsed));
    twigs.forEach(({ tick }) => tick(deltaSeconds));
    extras.fading.forEach(({ tick }) => tick(deltaSeconds));
  };

  return { group, knots, twigs, ghosts, soil, showSoil, addKnot, addTwig, removeTwig, wither, setGhosts, setDots, tick };
}

export type Board = ReturnType<typeof createBoard>;
