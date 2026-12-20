export interface LacksShortcutInput {
  x: string;
  y: string;
  z: string;
}

export interface CreateShortcutEdgeInput {
  x: string;
  z: string;
}

export type TestFunction = (x: string, y: string) => boolean;
