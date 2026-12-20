import { constant, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Labels, Step } from "./types";
import type { Scene } from "./scene";
import { type Probe } from "./sets";
import { type SessionState } from "./state";
import { number } from "./text";
import type { WhenGandaInput, WhenOkInput } from "./view-types";
import { whenOk } from "./view-helpers";

export interface PartnerViewContext {
  farAsk: Labels["farAsk"];
  crossMark: Labels["crossMark"];
  listJoin: Labels["listJoin"];
  layer: Scene["layer"];
}

export const createPartnerView = ({ farAsk, crossMark, listJoin, layer }: PartnerViewContext) => {
  const partnerText = (probe: Probe | null, buffer: string) => {
    const whenNoProbe = () => (buffer === "" ? farAsk : buffer);
    const whenKeluar = ({ partner }: WhenOkInput) => `${number(partner)} ${crossMark}`;
    const whenGanda = ({ partners }: WhenGandaInput) => join(map(partners, number), listJoin);
    return match(probe)
      .with(null, whenNoProbe)
      .with({ kind: "ok" }, whenOk)
      .with({ kind: "keluar" }, whenKeluar)
      .with({ kind: "kosong" }, constant(crossMark))
      .with({ kind: "ganda" }, whenGanda)
      .exhaustive();
  };

  /** Which number each row's far slot shows (null: hidden), and which visible items are lit. */
  const farState = ({ kind }: Step, state: SessionState) => {
    const { far } = state;
    if (kind !== "aturan" || !far) return { texts: [null, null], lit: [] };
    const asked = far.side === "top" ? 0 : 1;
    const seen = (row: number, position: number) => !!layer.rows[row]?.byId.get(String(position));
    const { probe } = far;
    const other = probe?.kind === "ok" ? probe.partner : null;
    const createText = (row: number) => {
      const whenRowOfAsked = () => (seen(row, far.position) ? null : number(far.position));
      const isPartnerVisible = () => other !== null && seen(row, other);
      const otherwisePartnerText = () => partnerText(probe, state.buffer);
      return match(row)
        .when(constant(row === asked), whenRowOfAsked)
        .when(isPartnerVisible, constant(null))
        .otherwise(otherwisePartnerText);
    };
    const texts = [0, 1].map(createText);
    return { texts, lit: [`${asked}:${far.position}`, ...(other !== null ? [`${1 - asked}:${other}`] : [])] };
  };

  return { farState };
};
