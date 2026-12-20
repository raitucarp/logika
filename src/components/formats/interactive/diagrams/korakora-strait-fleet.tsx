import { filter, map, round } from "lodash-es";
import { TIDORE_BERTHS, ade } from "@/components/assembly3d/sculpt-korakora-example";
import { INK } from "./inks";
import { LEFT, RIGHT, PIER, ternateY, tidoreY, Number, Boat } from "./korakora-strait-parts";

const BACK_FLEET = {
  route: { stroke: INK.secondary, strokeWidth: "0.5", strokeDasharray: "1.2 1" },
  landedBoat: { x: LEFT + PIER + 6, color: INK.secondary },
  beyond: { x: LEFT + PIER + 6, y: 82, content: "…", color: INK.secondary },
} as const;

const renderBackRoute = (z: number) => {
  const to = ade(z) <= 6 ? ternateY(ade(z)) : 80;
  const routeKey = `g${z}`;
  const routePath = `M${RIGHT - PIER} ${tidoreY(z)} L${LEFT + PIER + 6} ${round(to, 2)}`;
  return <path key={routeKey} d={routePath} {...BACK_FLEET.route} />;
};

const isAdeBelowSix = (z: number) => ade(z) <= 6;

const renderTidoreBerth = (z: number) => <Boat key={z} {...BACK_FLEET.landedBoat} y={ternateY(ade(z))} homeBerth={z} />;

/** Step 4 · Tidore's boats under g: to Ternate's berths 2 … 6; boat −2 goes on to berth 7, past the "…". */
export function BackFleet() {
  const backRoutes = map(TIDORE_BERTHS, renderBackRoute);
  const landedBack = map(filter(TIDORE_BERTHS, isAdeBelowSix), renderTidoreBerth);
  return (
    <>
      {backRoutes}
      {landedBack}
      <Number {...BACK_FLEET.beyond} />
    </>
  );
}
