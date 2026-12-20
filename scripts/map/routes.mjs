/** Routes between realms: gentle curves, marked as sea lanes when most of the way runs over water. */
import { range } from "lodash-es";

const roundToTenth = (number) => Math.round(number * 10) / 10;

const pairRealmWithId = (realm) => [realm.id, realm];
const formatRoutePoint = ([x, y]) => `${roundToTenth(x)} ${roundToTenth(y)}`;

export const planRoutes = (grid, realms, pairs) => {
  const byId = Object.fromEntries(realms.map(pairRealmWithId));
  const elevationAt = (x, y) =>
    grid.elevations[Math.round(y / grid.step) * grid.columnCount + Math.round(x / grid.step)] ?? -1;
  const hasBothRealms = ([first, second]) => byId[first] && byId[second];
  const describeRoute = ([first, second], pairIndex) => {
    const [fromRealm, toRealm] = [byId[first], byId[second]];
    const length = Math.hypot(toRealm.x - fromRealm.x, toRealm.y - fromRealm.y);
    const bend = (pairIndex % 2 ? 1 : -1) * length * 0.16;
    const [controlX, controlY] = [
      (fromRealm.x + toRealm.x) / 2 - ((toRealm.y - fromRealm.y) / length) * bend,
      (fromRealm.y + toRealm.y) / 2 + ((toRealm.x - fromRealm.x) / length) * bend,
    ];
    const at = (progress) => [
      (1 - progress) ** 2 * fromRealm.x + 2 * (1 - progress) * progress * controlX + progress * progress * toRealm.x,
      (1 - progress) ** 2 * fromRealm.y + 2 * (1 - progress) * progress * controlY + progress * progress * toRealm.y,
    ];
    // Start and stop clear of both medallions.
    const trim = Math.min(0.3, 34 / length);
    const createPoint = (index) => at(trim + ((1 - 2 * trim) * index) / 24);
    const points = range(0, 25).map(createPoint);
    const isPointOverSea = ([x, y]) => elevationAt(x, y) <= 0;
    const wet = points.filter(isPointOverSea).length / points.length;
    return { from: first, to: second, sea: wet > 0.35, pathData: `M${points.map(formatRoutePoint).join("L")}` };
  };

  return pairs.filter(hasBothRealms).map(describeRoute);
};
