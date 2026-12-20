/** Lab 3 of "bilangan-bulat": the Muncar auction hall in 3D, where Mbah Sumi files every slip in its balance box. */

/** A slip of the day, with the boat it came from. */
export interface IntegerBoatSlip {
  id: string;
  boat: string;
  masuk: number;
  keluar: number;
}

export interface IntegerHallConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  /** Crates in and out run from 0 to max; Mbah Sumi's boxes hold balances −max … max. */
  max: number;
  /** The day's slips, in the order Wahyu brings them to the table. */
  queue: IntegerBoatSlip[];
  /** Name of a slip written by hand with the steppers. */
  customBoat: string;
  masukLabel: string;
  keluarLabel: string;
  fileLabel: string;
  resetLabel: string;
  /** Slot `{{n}}`: tags over the two crate stacks on the table. */
  stageIn: string;
  stageOut: string;
  stageSumi: string;
  stageWahyu: string;
  /** Slots `{{boat}}`, `{{pair}}`: the slip lying on the table. */
  tableLine: string;
  /** Slots `{{boat}}`, `{{pair}}`, `{{box}}`: the slip just filed. */
  filedLine: string;
  /** Slots `{{box}}`, `{{balance}}`, `{{list}}`: a clicked box and the slips in it. */
  pickedLine: string;
  /** Slot `{{box}}`: a clicked box that holds no slip yet. */
  pickedEmpty: string;
  /** Every slip of the day has been filed (steppers still write new ones). */
  doneLine: string;
  legendIn: string;
  legendOut: string;
  legendBox: string;
}
