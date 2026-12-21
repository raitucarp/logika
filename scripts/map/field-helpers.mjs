import { isEmpty, range, uniq } from "lodash-es";

/** Flood-fills connected land cells; returns a component id per cell (-1 for sea). */
export const labelComponents = (elevations, columnCount, rowCount) => {
  const component = new Int32Array(columnCount * rowCount).fill(-1);
  const isUnlabelledLand = (cellIndex) => elevations[cellIndex] > 0 && component[cellIndex] < 0;
  const neighbours = (cellIndex) => {
    const isAdjacentCell = (neighbor) =>
      neighbor >= 0 &&
      neighbor < columnCount * rowCount &&
      Math.abs((neighbor % columnCount) - (cellIndex % columnCount)) <= 1;
    return [cellIndex - 1, cellIndex + 1, cellIndex - columnCount, cellIndex + columnCount].filter(isAdjacentCell);
  };
  /** Labels one ring of cells, then spreads to the next ring until the island is covered. */
  const spreadFrom = (frontier, componentId) => {
    if (isEmpty(frontier)) return;
    const labelCell = (cellIndex) => {
      component[cellIndex] = componentId;
    };
    frontier.forEach(labelCell);
    spreadFrom(uniq(frontier.flatMap(neighbours).filter(isUnlabelledLand)), componentId);
  };
  const floodFromCell = (componentCount, start) => {
    if (!isUnlabelledLand(start)) return componentCount;
    spreadFrom([start], componentCount);
    return componentCount + 1;
  };
  range(columnCount * rowCount).reduce(floodFromCell, 0);
  return component;
};
