/** Lab 3 of "teorema-cantor": the kampung lane in 3D, where Bang Jali carries the list nobody holds from door to door. */

import type { CountListPreset } from "./cantor-lab";

export interface CountLaneConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  /** How many houses stand along the lane (3 … 5). */
  count: number;
  presetsLabel: string;
  presets: CountListPreset[];
  /** Slot `{{x}}`: label over the chips that edit the list of the picked house. */
  editLabel: string;
  pickHint: string;
  walkNextLabel: string;
  walkAllLabel: string;
  resetLabel: string;
  /** Slot `{{bar}}` (TeX): before Bang Jali sets off, with the list he carries. */
  idleLine: string;
  /** Slots `{{x}}`, `{{list}}` (TeX): house x is on its own list, so it is not on Bang Jali's list. */
  memberKnock: string;
  /** Slots `{{x}}`, `{{list}}` (TeX): house x is not on its own list, so it is on Bang Jali's list. */
  outsiderKnock: string;
  /** Slot `{{bar}}` (TeX): every door was knocked, and no house holds the list. */
  doneLine: string;
  /** Slot `{{x}}`: the 3D tag over Bang Jali at the door of house x. */
  jaliTag: string;
  /** Slots `{{x}}`, `{{list}}` (plain text, e.g. {b, m}): the caption of the picked house. */
  pickedTag: string;
}
