export const readLength = (houses: number[]) => houses.length;

export const readHousesJoin = (houses: number[]) => houses.join(",");

export const isXAboveZero = (x: number) => x >= 0;

export const rotate = <Value>(xValues: Value[], shift: number) => {
  const offset = ((shift % xValues.length) + xValues.length) % xValues.length;
  return [...xValues.slice(offset), ...xValues.slice(0, offset)];
};
