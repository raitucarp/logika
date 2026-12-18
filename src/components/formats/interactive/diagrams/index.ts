/** Each assembly stage variant and the diagram that draws it, step by step. */
import type { ComponentType } from "react";
import type { AssemblyStageVariant } from "@/data/topic-schema";
import { SpiceTrayDiagram } from "./spice-tray";
import { LotusNestDiagram } from "./lotus-nest";
import { BambooBeadsDiagram } from "./bamboo-beads";
import { TwinPondsDiagram } from "./twin-ponds";
import { CoordinateBridgeDiagram } from "./coordinate-bridge";
import { MirrorVortexDiagram } from "./mirror-vortex";
import { ThreeObjectionsDiagram } from "./three-objections";
import { WovenMatDiagram } from "./woven-mat";
import { SevenBadgesDiagram } from "./seven-badges";
import { SteppedTerraceDiagram } from "./stepped-terrace";
import { KinVillageDiagram } from "./kin-village";
import { SpiceHarborDiagram } from "./spice-harbor";
import { BanyanLineageDiagram } from "./banyan-lineage";
import { RelationLoomDiagram } from "./relation-loom";
import { RiceMillDiagram } from "./rice-mill";
import { SamanRowDiagram } from "./saman-row";
import { BatikPlotDiagram } from "./batik-plot";
import { LontaraLedgerDiagram } from "./lontara-ledger";
import { SagoLineDiagram } from "./sago-line";
import { LighthouseCodesDiagram } from "./lighthouse-codes";
import { BetangRollDiagram } from "./betang-roll";
import { SaltPansDiagram } from "./salt-pans";
import { HerbDrawersDiagram } from "./herb-drawers";
import { JalurSeatsDiagram } from "./jalur-seats";
import { KolintangRowsDiagram } from "./kolintang-rows";
import { CarbideCannonsDiagram } from "./carbide-cannons";
import { PalangInvitesDiagram } from "./palang-invites";
import { BegibungTraysDiagram } from "./begibung-trays";
import { KorakoraStraitDiagram } from "./korakora-strait";
import { SandeqHullDiagram } from "./sandeq-hull";
import { MusiTwinDiagram } from "./musi-twin";
import { SasandoStringsDiagram } from "./sasando-strings";
import { LimbotoGaugeDiagram } from "./limboto-gauge";
import { TongkonanSquaresDiagram } from "./tongkonan-squares";
import { KerinciBlendDiagram } from "./kerinci-blend";
import { MuncarLedgerDiagram } from "./muncar-ledger";

export interface DiagramStepProps {
  readonly stepNumber: number;
}

export const ASSEMBLY_DIAGRAMS: Record<AssemblyStageVariant, ComponentType<DiagramStepProps>> = {
  "spice-tray": SpiceTrayDiagram,
  "lotus-nest": LotusNestDiagram,
  "bamboo-beads": BambooBeadsDiagram,
  "twin-ponds": TwinPondsDiagram,
  "coordinate-bridge": CoordinateBridgeDiagram,
  "mirror-vortex": MirrorVortexDiagram,
  "three-objections": ThreeObjectionsDiagram,
  "woven-mat": WovenMatDiagram,
  "seven-badges": SevenBadgesDiagram,
  "stepped-terrace": SteppedTerraceDiagram,
  "kin-village": KinVillageDiagram,
  "spice-harbor": SpiceHarborDiagram,
  "banyan-lineage": BanyanLineageDiagram,
  "relation-loom": RelationLoomDiagram,
  "rice-mill": RiceMillDiagram,
  "saman-row": SamanRowDiagram,
  "batik-plot": BatikPlotDiagram,
  "lontara-ledger": LontaraLedgerDiagram,
  "sago-line": SagoLineDiagram,
  "lighthouse-codes": LighthouseCodesDiagram,
  "betang-roll": BetangRollDiagram,
  "salt-pans": SaltPansDiagram,
  "herb-drawers": HerbDrawersDiagram,
  "jalur-seats": JalurSeatsDiagram,
  "kolintang-rows": KolintangRowsDiagram,
  "carbide-cannons": CarbideCannonsDiagram,
  "palang-invites": PalangInvitesDiagram,
  "begibung-trays": BegibungTraysDiagram,
  "korakora-strait": KorakoraStraitDiagram,
  "sandeq-hull": SandeqHullDiagram,
  "musi-twin": MusiTwinDiagram,
  "sasando-strings": SasandoStringsDiagram,
  "limboto-gauge": LimbotoGaugeDiagram,
  "tongkonan-squares": TongkonanSquaresDiagram,
  "kerinci-blend": KerinciBlendDiagram,
  "muncar-ledger": MuncarLedgerDiagram,
};
