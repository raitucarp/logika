import { constant } from "lodash-es";
import { match } from "ts-pattern";

export const PORTRAIT_ASPECT = 1.1;

/** Portrait bands in CSS px: the HUD wraps to two rows on canvases narrower than PHONE. */
export const BANDS = { phoneTop: 108, tabletTop: 84, bottom: 52, phone: 500 };

/** Which layout a w × h canvas (CSS px) gets: portrait phones, portrait tablets, or wide. */
export type CanvasKind = "phone" | "tablet" | "wide";

const whenWide = () => "wide" as const;

const whenWidthBelowPhone = () => "phone" as const;

const otherwiseTablet = () => "tablet" as const;

export const canvasKind = (width: number, height: number): CanvasKind =>
  match(width)
    .when(constant(width / height >= PORTRAIT_ASPECT), whenWide)
    .when(constant(width < BANDS.phone), whenWidthBelowPhone)
    .otherwise(otherwiseTablet);
