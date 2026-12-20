export type Strength = "wajib" | "saran";

export interface PrerequisiteClause {
  /** Satisfied by any one of these chapters. */
  readonly any: readonly string[];
  readonly group?: string;
  readonly strength: Strength;
  /** "rujukan": counted from `\olref` in the text; "kurasi": from the textbooks' reading order. */
  readonly via: "rujukan" | "kurasi";
}

export interface CurriculumSection {
  readonly id: string;
  readonly file: string;
  readonly title: string;
}

export interface CurriculumNode {
  readonly id: string;
  readonly part: string;
  readonly name: string;
  readonly title: string;
  readonly optional: boolean;
  readonly column: number;
  readonly row: number;
  readonly prereqs: readonly PrerequisiteClause[];
  readonly sections: readonly CurriculumSection[];
}

export interface CurriculumLane {
  readonly part: string;
  readonly row: number;
  readonly rows: number;
}

export interface LearningPath {
  readonly id: string;
  readonly name: string;
  readonly book: string;
  /** Chapter ids, or `@group` for "any one chapter of the group". */
  readonly chapters: readonly string[];
}

export interface ChoiceGroup {
  readonly name: string;
  readonly members: readonly string[];
}
