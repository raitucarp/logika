import * as THREE from "three";
import { flatMap, forEach, map, max } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makePlaque } from "./plaque";
import { dropObject, dropSprite, textSprite } from "./sprites";
import { boardLines } from "./text";
import { FRONT, onPlank, RISE, type Layout, type TextSizes } from "./layout";
import type { Plan } from "./portrait";
import type { Labels, Order, Spec } from "./types";

/**
 * The order board beyond the mat's left corner and the customer beside it.
 * The board shows who ordered and the rule of the mat (in words or as a set);
 * hovering or tapping it repeats the order. Its framing extent is measured
 * over every order of the level so later, longer orders still fit the view.
 * On phones the board stands on the yard right above the loom, in the spot
 * the phone plan keeps for it, without its post and customer.
 */

const LINE_GAP = 0.4;
/** Bottom of the board: keeps it clear of the row beam's name sign. */
const BASE_Y = 1.2;
/** World direction that moves a point straight right on screen. */
const SCREEN_RIGHT = new THREE.Vector3(Math.SQRT1_2, 0, -Math.SQRT1_2);

export function buildBoard(root: THREE.Group, spec: Spec, layout: Layout, labels: Labels, palette: GamePalette, text: TextSizes, phone: Plan | null) {
  const group = new THREE.Group();
  root.add(group);
  if (!phone) {
    group.position.copy(layout.board);
    const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, BASE_Y + 0.2, 8), makeRisoMaterial({ color: "#7a5236" })));
    post.position.y = (BASE_Y - 0.2) / 2;
    group.add(post);
  }

  const linesOf = (o: Order) => boardLines(o, labels);
  const lineOpts = (first: boolean) => ({
    color: first ? palette.paper : palette.ink,
    background: first ? palette.soga : palette.paper,
    border: palette.ink,
    size: first ? text.title : text.line,
  });

  // Measure the widest board of the level for the camera framing.
  const widths = flatMap(spec.orders, (o) =>
    map(linesOf(o), (t, i) => {
      const s = textSprite(t, lineOpts(i === 0));
      const w = s.scale.x;
      dropSprite(s);
      return w;
    })
  );
  const maxW = (max(widths) ?? 3) + 0.3;
  const maxLines = max(map(spec.orders, (o) => o.sign.length + 1)) ?? 2;
  const top = BASE_Y + maxLines * LINE_GAP + 0.2;
  const extent = flatMap([BASE_Y - 0.2, top], (y) =>
    map([-1, 1], (s) => layout.board.clone().addScaledVector(SCREEN_RIGHT, (s * maxW) / 2).setY(y))
  );

  const view = { parts: [] as THREE.Object3D[], figure: null as THREE.Object3D | null };
  const plaque = makePlaque("", lineOpts(false), { note: "" });
  plaque.sprite.visible = false;
  group.add(plaque.group);

  /** Phone: a plank standing on the yard at the bottom of the plan's board spot, lines from its top down. */
  const standPhone = (plan: Plan, sprites: THREE.Sprite[]) => {
    const { u } = plan;
    const base = plan.board.cy - plan.board.h / 2;
    const w = (max(map(sprites, (s) => s.scale.x)) ?? 2) + 0.3 * u;
    const h = sprites.length * u + (sprites.length - 1) * 0.1 * u + 0.3 * u;
    const plank = makeBlock(w, h / RISE, 0.08, { color: "#b0784a", halftone: 0.35 }, 0.04);
    plank.rotation.y = Math.PI / 4;
    plank.position.copy(onPlank(0, base, base));
    forEach(sprites, (s, i) => s.position.copy(onPlank(0, base + h - 0.15 * u - u / 2 - i * 1.1 * u, base).add(FRONT)));
    plaque.hit.scale.set(w + 0.2, h + 0.1, 1);
    plaque.group.position.copy(onPlank(0, base + h / 2, base).add(FRONT));
    return plank;
  };

  /** Wide yard: the plank on its post, the customer beside it. */
  const standWide = (order: Order, sprites: THREE.Sprite[]) => {
    forEach(sprites, (s, i) => (s.position.y = BASE_Y + (sprites.length - i - 0.5) * LINE_GAP));
    const w = (max(map(sprites, (s) => s.scale.x)) ?? 2) + 0.3;
    const h = sprites.length * LINE_GAP + 0.2;
    const plank = makeBlock(w, h, 0.08, { color: "#b0784a", halftone: 0.35 }, 0.04);
    // makeBlock stands w wide, h tall and thin along z; turning it 45° faces it to the camera.
    plank.rotation.y = Math.PI / 4;
    plank.position.set(-0.1, BASE_Y - 0.1, -0.1);
    plaque.hit.scale.set(w + 0.4, h + 0.3, 1);
    plaque.group.position.y = BASE_Y + h / 2 - 0.1;
    if (view.figure) dropObject(view.figure);
    const [body, hat] = order.look ?? [palette.nila, palette.gold];
    const figure = makeFigure(body, hat);
    figure.position.copy(layout.customer);
    figure.rotation.y = Math.PI / 4;
    root.add(figure);
    view.figure = figure;
    return plank;
  };

  const show = (order: Order) => {
    forEach(view.parts, dropObject);
    const sprites = map(linesOf(order), (t, i) => textSprite(t, lineOpts(i === 0)));
    const plank = phone ? standPhone(phone, sprites) : standWide(order, sprites);
    view.parts = [plank, ...sprites];
    group.add(plank, ...sprites);
    Object.assign(plaque.group.userData, { note: order.say });
  };

  const tick = (elapsed: number) => {
    if (view.figure) view.figure.position.y = layout.customer.y + Math.abs(Math.sin(elapsed * 2.2)) * 0.05;
  };

  return { show, tick, extent, hit: plaque.group };
}

export type Board = ReturnType<typeof buildBoard>;
