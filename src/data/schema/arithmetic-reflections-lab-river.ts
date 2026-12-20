/** Lab 3 of "renungan-aritmetisasi": two raft houses on the Musi, built from different plans, the same cargo on both. */

export interface ArithmetizationRiverConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** At most this many sacks and this many floats on each raft. */
  max: number;
  crateLabel: string;
  floatLabel: string;
  pairLabel: string;
  resetLabel: string;
  /** Plain tag texts on the stage (no `$`): slots `{{record}}` (the raft's own record) and `{{level}}`. */
  uluTag: string;
  ilirTag: string;
  gaugeTag: string;
  stageHint: string;
  legendCrate: string;
  legendFloat: string;
  legendLine: string;
  /** Slots `{{a}}`, `{{b}}`, `{{set}}` (the pair as a set, TeX): Ulu's record, ⟨a, b⟩ (may hold inline `$…$`). */
  uluLine: string;
  /** The same slots for Ilir's record, the mirrored pair ‖a, b‖. */
  ilirLine: string;
  /** Slot `{{level}}`: both rafts sink by the net load, rise when the floats win, or ride empty. */
  sinkLine: string;
  riseLine: string;
  evenLine: string;
  /** After a sack and a float are added together: Ulu's record changed, the depth did not. */
  pairNote: string;
  /** Shown when a raft is clicked: how it is built. */
  uluPlan: string;
  ilirPlan: string;
}
