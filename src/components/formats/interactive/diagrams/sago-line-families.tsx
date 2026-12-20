import { map } from "lodash-es";
import { INK } from "./inks";
import { Log, Trough, Pot, link } from "./sago-line-parts";

const FAMILIES = {
  log: { x: 16 },
  trough: { x: 60 },
  pot: { x: 100 },
} as const;

const renderLog = (y: number) => <Log key={y} {...FAMILIES.log} y={y} />;

const renderTrough = (y: number) => <Trough key={y} {...FAMILIES.trough} y={y} />;

const renderPot = (y: number, index: number) => {
  const isPotEmpty = index === 2;
  return <Pot key={y} {...FAMILIES.pot} y={y} isEmpty={isPotEmpty} />;
};

const createPotLink = (y: number) => link(70, y, 92, y, INK.primary, `k${y}`);

export function Families() {
  const trunkY = [30, 50];
  const by = [22, 40, 58];
  const logs = map(trunkY, renderLog);
  const troughs = map(by, renderTrough);
  const pots = map(by, renderPot);
  const createLogLink = (y: number, index: number) => link(28, y, 50, by[index], INK.secondary, `h${index}`);
  const logLinks = map(trunkY, createLogLink);
  const potLinks = map(by, createPotLink);
  return (
    <>
      {logs}
      {troughs}
      {pots}
      {logLinks}
      {potLinks}
    </>
  );
}
