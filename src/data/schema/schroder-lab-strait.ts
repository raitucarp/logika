/** Lab 3 · the strait in 3D: both fleets cross to each other's berths, empty berths are marked, Om Yusuf's star guides them. */
export interface SchroederBernsteinStraitConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  startRoute: string;
  routesLabel: string;
  /** Boats (and berths) shown per harbour of an endless fleet. */
  window: number;
  sailLabel: string;
  homeLabel: string;
  /** Plain names on the 3D stage (no `$…$`). */
  stageTernate: string;
  stageTidore: string;
  stageYusuf: string;
  /** Plain "…" after the last berth of an endless harbour, on the 3D stage. */
  stageMore: string;
  /** Legend under the stage: a Ternate boat, a Tidore boat, the buoy of an empty berth, a faint boat from beyond the view. */
  legendTernate: string;
  legendTidore: string;
  legendEmpty: string;
  legendBeyond: string;
  /** Written when a harbour has no empty berth in view. */
  noneMark: string;
  /** Before the fleets sail. */
  idleLine: string;
  /** Slots `{{ternate}}`, `{{tidore}}`: empty berths in view at each harbour after the crossing. */
  sailedLine: string;
  /** Slot `{{list}}`: boats sailing to berths beyond the view. */
  beyondLine: string;
  /** Om Yusuf's word once both fleets have berthed one-to-one (inline `$…$`). */
  starLine: string;
  /** Slots `{{harbour}}`, `{{berth}}`: prefix of the tag of a clicked berth. */
  pickedBerth: string;
  /** Slots `{{side}}`, `{{boat}}`: who lies at the clicked berth. */
  pickedBoat: string;
  /** Slots `{{side}}`, `{{boat}}`: the berth is taken by a boat from beyond the view. */
  pickedBeyond: string;
  pickedEmpty: string;
  /** Before sailing: the berth holds its own boat. */
  pickedHome: string;
}
