import type * as THREE from "three";
import type { AssemblyVariant, PartRegistrar, SharedSurfacePack } from "./types";
import { buildSpiceTrayDiorama } from "./diorama-spice-tray";
import { buildLotusNestDiorama } from "./diorama-lotus-nest";
import { buildBambooBeadsDiorama } from "./diorama-bamboo-beads";
import { buildTwinPondsDiorama } from "./diorama-twin-ponds";
import { buildCoordinateBridgeDiorama } from "./diorama-coordinate-bridge";
import { buildMirrorVortexDiorama } from "./diorama-mirror-vortex";
import { buildThreeObjectionsDiorama } from "./diorama-three-objections";
import { buildWovenMaterialDiorama } from "./diorama-woven-rug";
import { buildSevenBadgesDiorama } from "./diorama-seven-badges";
import { buildSteppedTerraceDiorama } from "./diorama-stepped-terrace";
import { buildKinVillageDiorama } from "./diorama-kin-village";
import { buildSpiceHarborDiorama } from "./diorama-spice-harbor";
import { buildBanyanLineageDiorama } from "./diorama-banyan-lineage";
import { buildRelationLoomDiorama } from "./diorama-relation-loom";
import { buildRiceMillDiorama } from "./diorama-rice-mill";
import { buildSamanRowDiorama } from "./diorama-saman-row";
import { buildBatikPlotDiorama } from "./diorama-batik-plot";
import { buildLontaraLedgerDiorama } from "./diorama-lontara-ledger";
import { buildSagoLineDiorama } from "./diorama-sago-line";
import { buildLighthouseCodesDiorama } from "./diorama-lighthouse-codes";
import { buildBetangRollDiorama } from "./diorama-betang-roll";
import { buildSaltPansDiorama } from "./diorama-salt-pans";
import { buildHerbDrawersDiorama } from "./diorama-herb-drawers";
import { buildJalurSeatsDiorama } from "./diorama-jalur-seats";
import { buildKolintangRowsDiorama } from "./diorama-kolintang-rows";
import { buildCarbideCannonsDiorama } from "./diorama-carbide-cannons";
import { buildPalangInvitesDiorama } from "./diorama-palang-invites";
import { buildBegibungTraysDiorama } from "./diorama-begibung-trays";
import { buildKorakoraStraitDiorama } from "./diorama-korakora-strait";
import { buildMuncarLedgerDiorama } from "./diorama-muncar-ledger";
import { buildKerinciBlendDiorama } from "./diorama-kerinci-blend";
import { buildTongkonanSquaresDiorama } from "./diorama-tongkonan-squares";
import { buildLimbotoGaugeDiorama } from "./diorama-limboto-gauge";
import { buildSasandoStringsDiorama } from "./diorama-sasando-strings";
import { buildMusiTwinDiorama } from "./diorama-musi-twin";
import { buildSandeqHullDiorama } from "./diorama-sandeq-hull";

export type DioramaBuilder = (root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) => void;

/** Which 3D diorama each rakit variant builds. A new variant is one import and one entry here. */
export const DIORAMA_BUILDERS: Record<AssemblyVariant, DioramaBuilder> = {
  "spice-tray": buildSpiceTrayDiorama,
  "lotus-nest": buildLotusNestDiorama,
  "bamboo-beads": buildBambooBeadsDiorama,
  "twin-ponds": buildTwinPondsDiorama,
  "coordinate-bridge": buildCoordinateBridgeDiorama,
  "mirror-vortex": buildMirrorVortexDiorama,
  "three-objections": buildThreeObjectionsDiorama,
  "woven-mat": buildWovenMaterialDiorama,
  "seven-badges": buildSevenBadgesDiorama,
  "stepped-terrace": buildSteppedTerraceDiorama,
  "kin-village": buildKinVillageDiorama,
  "spice-harbor": buildSpiceHarborDiorama,
  "banyan-lineage": buildBanyanLineageDiorama,
  "relation-loom": buildRelationLoomDiorama,
  "rice-mill": buildRiceMillDiorama,
  "saman-row": buildSamanRowDiorama,
  "batik-plot": buildBatikPlotDiorama,
  "lontara-ledger": buildLontaraLedgerDiorama,
  "sago-line": buildSagoLineDiorama,
  "lighthouse-codes": buildLighthouseCodesDiorama,
  "betang-roll": buildBetangRollDiorama,
  "salt-pans": buildSaltPansDiorama,
  "herb-drawers": buildHerbDrawersDiorama,
  "jalur-seats": buildJalurSeatsDiorama,
  "kolintang-rows": buildKolintangRowsDiorama,
  "carbide-cannons": buildCarbideCannonsDiorama,
  "palang-invites": buildPalangInvitesDiorama,
  "begibung-trays": buildBegibungTraysDiorama,
  "korakora-strait": buildKorakoraStraitDiorama,
  "muncar-ledger": buildMuncarLedgerDiorama,
  "kerinci-blend": buildKerinciBlendDiorama,
  "tongkonan-squares": buildTongkonanSquaresDiorama,
  "limboto-gauge": buildLimbotoGaugeDiorama,
  "sasando-strings": buildSasandoStringsDiorama,
  "musi-twin": buildMusiTwinDiorama,
  "sandeq-hull": buildSandeqHullDiorama,
};
