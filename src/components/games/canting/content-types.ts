/** What the papan shows during a step: a title, short lines (clues with their status) and buttons. */
export type ButtonTone = "main" | "plain";

export interface PanelLine {
  readonly text: string;
  /** The clue this line belongs to (hover explains it). */
  readonly clue?: number;
}

export interface PanelContent {
  readonly title: string;
  readonly lines: PanelLine[];
  readonly buttons: { readonly id: string; readonly text: string; readonly tone: ButtonTone }[];
}
