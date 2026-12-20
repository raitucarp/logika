/** Lab 3 · the jalur in 3D: Sari calls a seat and its rower stands; under j some seats stay empty. */
export interface PairingAlternativeJalurConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  /** How many seats the 3D canoe has. */
  seats: number;
  seatLabel: string;
  stepBackLabel: string;
  stepForwardLabel: string;
  callLabel: string;
  sitLabel: string;
  /** The two seatings: by h (every seat full) and by j (seats left empty). */
  fullModeLabel: string;
  gappyModeLabel: string;
  /** Prefix of the floating tag, e.g. "Kursi". */
  calledPrefix: string;
  /** Floating tag of an empty seat, e.g. "kosong". */
  emptyTag: string;
  /** Before Sari calls a seat. */
  idleLine: string;
  /** Slots `{{seat}}`, `{{chain}}`, `{{n}}`, `{{m}}`, `{{pair}}`, `{{clan}}`, `{{code}}`: h-seating, a rower stands. */
  fullLine: string;
  /** Slots `{{seat}}`, `{{n}}`, `{{m}}`, `{{pair}}`, `{{clan}}`, `{{two}}`, `{{three}}`: j-seating, a rower stands. */
  gappyLine: string;
  /** Slots `{{seat}}`, `{{stranger}}`: j-seating, nobody sits there. */
  gappyEmptyLine: string;
  /** Slot `{{total}}`: under h every seat is taken by exactly one rower. */
  fullSummary: string;
  /** Slots `{{total}}`, `{{used}}`, `{{count}}`, `{{list}}`: under j some seats stay empty. */
  gappySummary: string;
}
