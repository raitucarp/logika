/** Wording + data for the bespoke labs of the "graf" topic. */

/** One spice harbour = one vertex of the graph. */
export interface GraphHarbor {
  /** Short symbol used in the math, e.g. "1". */
  id: string;
  /** Everyday name shown beside the node, e.g. "Pala". */
  name: string;
}

/** One one-way sea lane = one edge ⟨from, to⟩ ∈ E. */
export interface GraphEdge {
  from: string;
  to: string;
}

/** Wording shared by every arrow-drawing editor of the topic. */
export interface GraphDrawCopy {
  pickHint: string;
  /** `#v` is replaced by the picked harbour's name. */
  selectedTemplate: string;
  clearLabel: string;
  /** Caption of a harbour that is drawn on the map but not counted in V. */
  outsideTag: string;
}

/** Lab 1: one graph, three synchronised faces (set of pairs, V × V grid, drawing). */
export interface GraphViewsConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** Harbours that may be counted in V (all are drawn; unticked ones fade out). */
  harbors: string[];
  startVertices: string[];
  startEdges: GraphEdge[];
  harborsLabel: string;
  /** Shown when a harbour still touching a lane is unticked; `#v` = its name. */
  blockedTemplate: string;
  /** Shown when V holds a harbour without lanes; `#list` = the KaTeX list of such harbours. */
  isolatedTemplate: string;
  pairsLabel: string;
  gridLabel: string;
  drawingLabel: string;
  cornerLabel: string;
  addLabel: string;
  fromLabel: string;
  toLabel: string;
  removeLabel: string;
  emptyPairs: string;
  /** KaTeX templates; `#x`, `#y` are filled in. */
  inTemplate: string;
  outTemplate: string;
  focusPrompt: string;
  synchronizationNote: string;
}

export type GraphMissionMode = "read" | "draw";

export interface GraphMission {
  id: string;
  label: string;
  /** "read": the map is given, rebuild E in the grid. "draw": E is given, draw the lanes. */
  mode: GraphMissionMode;
  brief: string;
  vertices: string[];
  edges: GraphEdge[];
  /** Optional KaTeX description of E shown in "draw" missions instead of the listing. */
  ruleTex?: string;
  successNote: string;
}

export interface GraphMissionsConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  missions: GraphMission[];
  givenMapLabel: string;
  givenSetLabel: string;
  yourGridLabel: string;
  yourDrawingLabel: string;
  cornerLabel: string;
  /** Templates; `#n` is the number of pairs. */
  missingTemplate: string;
  extraTemplate: string;
  solvedBadge: string;
  progressPrefix: string;
  resetLabel: string;
}

export interface GraphNetwork {
  id: string;
  label: string;
  note: string;
  vertices: string[];
  edges: GraphEdge[];
}

/** Lab 3: the archipelago in 3D, islands as vertices, sea lanes with boats as edges. */
export interface GraphArchipelagoConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  networksLabel: string;
  networks: GraphNetwork[];
  pickPrompt: string;
  outLabel: string;
  inLabel: string;
  loopLabel: string;
  noneLabel: string;
  isolatedNote: string;
  legendOut: string;
  legendIn: string;
  legendLoop: string;
}

export interface GraphsLabConfiguration {
  harbors: GraphHarbor[];
  draw: GraphDrawCopy;
  views: GraphViewsConfiguration;
  missions: GraphMissionsConfiguration;
  archipelago: GraphArchipelagoConfiguration;
}
