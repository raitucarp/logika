import * as THREE from "three";
import { constant, includes } from "lodash-es";
import { P, match } from "ts-pattern";
import type { GamePalette } from "../engine";
import type { RoundInformation } from "./round";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { deskText } from "./text";
import type { Labels } from "./types";

interface WhenWithSignInput {
  sign: string;
}

interface WhenWithCardInput {
  card: string;
}

type InformationFunction = () => RoundInformation;

type FlashedKind = "signs" | "cards";

/**
 * Keeps the house in step with the session state: one f ribbon per sign,
 * one g thread per written entry (bold while its spelling is picked), the
 * entry chips, the rings of picked and lit pieces, the hover ring and the
 * desk. `tick` lifts the picked sign and lets the tiles breathe.
 */
export function createView(labels: Labels, scene: Scene, palette: GamePalette, information: InformationFunction) {
  const { soga, sage, gold, paperDeep } = palette;
  const { signPosition, cardPosition, desk, layer, signInk } = scene;
  const flashed = ({ flash }: SessionState, kind: FlashedKind, id: string) => {
    if (!flash || !includes(flash[kind], id)) return null;
    return flash.tone === "bad" ? soga : sage;
  };

  const where = (target: Target): THREE.Vector3 | null => {
    const whenWithSign = ({ sign }: WhenWithSignInput) => signPosition(sign);
    const whenWithCard = ({ card }: WhenWithCardInput) => cardPosition(card);
    return match(target)
      .with({ sign: P.string }, whenWithSign)
      .with({ card: P.string }, whenWithCard)
      .with({ button: "uji" }, constant(desk.uji.group.position))
      .with({ button: "mustahil" }, constant(desk.mustahil.group.position))
      .otherwise(constant(null));
  };

  const synchronizeMarkers = (state: SessionState) => {
    const point = state.hover && !state.isDone ? where(state.hover) : null;
    scene.hover.visible = !!point;
    if (point) scene.hover.position.set(point.x, 0.05, point.z);
    scene.hover.scale.setScalar(state.hover?.button ? 1.4 : 1);
    desk.uji.setHot(state.hover?.button === "uji");
    desk.mustahil.setHot(state.hover?.button === "mustahil");
  };

  const synchronize = (state: SessionState) => {
    const round = information();
    const { table } = round;
    const selected = state.selected;
    const synchronizeSign = (sign: string) => {
      const ring = selected?.sign === sign ? gold : flashed(state, "signs", sign);
      layer.signs.get(sign)?.setRing(ring);
      const from = signPosition(sign);
      const to = cardPosition(table.spellingOf[sign] ?? "");
      layer.spellingCords.get(sign)?.set(from && to ? { from, to, color: signInk[sign] ?? palette.ink } : null);
    };
    table.signs.forEach(synchronizeSign);
    const synchronizeSpelling = (spelling: string) => {
      const card = layer.cards.get(spelling);
      const x = state.dictionary[spelling];
      const ring = selected?.card === spelling ? gold : flashed(state, "cards", spelling);
      card?.setRing(ring ?? (selected?.sign ? paperDeep : null));
      card?.setEntry(
        x
          ? { glyph: round.glyph(x), text: round.name(x), isFilled: true }
          : { glyph: undefined, text: labels.emptyEntry, isFilled: false }
      );
      const from = cardPosition(spelling);
      const to = x ? signPosition(x) : null;
      layer.dictionaryCords
        .get(spelling)
        ?.set(from && to ? { from, to, color: gold, isBold: selected?.card === spelling } : null);
    };
    table.spellings.forEach(synchronizeSpelling);
    const text = deskText(round, labels);
    desk.setText([text.title, text.sub, text.line]);
    synchronizeMarkers(state);
  };

  const tick = (deltaSeconds: number, elapsed: number, state: SessionState) => {
    const { plan } = layer;
    if (!plan) return;
    const poseSign = (sign: string) =>
      layer.signs.get(sign)?.pose(state.selected?.sign === sign, plan.glyphY, deltaSeconds, elapsed);
    information().table.signs.forEach(poseSign);
  };

  return { synchronize, synchronizeMarkers, tick };
}

export type View = ReturnType<typeof createView>;
