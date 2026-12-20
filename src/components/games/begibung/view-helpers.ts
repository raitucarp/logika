import { number } from "./text";
import type { WhenOkInput } from "./view-types";

export const whenOk = ({ partner }: WhenOkInput) => number(partner);

export const whenInCrossed = () => "crossed" as const;

export const whenCardOfIndex = () => "on" as const;

export const otherwiseLook = () => "plain" as const;
