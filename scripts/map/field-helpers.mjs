import { range } from "lodash-es";

/** Flood-fills connected land cells; returns a component id per cell (-1 for sea). */
export const labelComponents = (elevations, columnCount, rowCount) => {
  const component = new Int32Array(columnCount * rowCount).fill(-1);
  const stack = new Int32Array(columnCount * rowCount);
  let count = 0;
  const neighbours = (cellIndex) => {
    const isAdjacentCell = (neighbor) =>
      neighbor >= 0 &&
      neighbor < columnCount * rowCount &&
      Math.abs((neighbor % columnCount) - (cellIndex % columnCount)) <= 1;
    return [cellIndex - 1, cellIndex + 1, cellIndex - columnCount, cellIndex + columnCount].filter(isAdjacentCell);
  };
  const floodFromCell = (start) => {
    if (elevations[start] <= 0 || component[start] >= 0) return;
    let top = 0;
    stack[top++] = start;
    component[start] = count;
    while (top > 0) {
      const cellIndex = stack[--top];
      const spreadToNeighbor = (neighbor) => {
        if (elevations[neighbor] > 0 && component[neighbor] < 0) {
          component[neighbor] = count;
          stack[top++] = neighbor;
        }
      };
      neighbours(cellIndex).forEach(spreadToNeighbor);
    }
    count += 1;
  };
  range(columnCount * rowCount).forEach(floodFromCell);
  return component;
};
