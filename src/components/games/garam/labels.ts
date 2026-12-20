/** Game-wide wording keys of "Garu Garam Kalianget" (values live in the game JSON `labels`). */

/** HUD chips and floating words. */
type HudKeys =
  "hudPatience" | "hudRound" | "hudNext" | "hudUndo" | "hudHint" | "floatDone" | "floatWrong" | "floatTrap";

/** In-world signs, tags, the pan names and the board's buttons and lines. */
type SignKeys =
  | "dots"
  | "dotsCorner"
  | "flagRight"
  | "flagDown"
  | "flagCorner"
  | "clueTag"
  | "panName"
  | "btnUndo"
  | "btnHint"
  | "boardLane"
  | "boardLaneEndless"
  | "boardChoose"
  | "boardNext";

/** Lane systems: the button text, the lane's name in sentences ({k} is its index), and the hover note. */
type LaneKeys =
  | "laneRows"
  | "laneCols"
  | "laneDiagonals"
  | "laneShells"
  | "nameRows"
  | "nameCols"
  | "nameDiagonals"
  | "nameShells"
  | "nameFree"
  | "noteLaneRows"
  | "noteLaneCols"
  | "noteLaneDiagonals"
  | "noteLaneShells";

/** What a step, an undo, a lane choice or a hint says. */
type StepKeys =
  | "raked"
  | "undone"
  | "undoFloor"
  | "ghost"
  | "jump"
  | "lane"
  | "laneEndless"
  | "order"
  | "clue"
  | "promised"
  | "laneDone"
  | "deadEnd"
  | "needLanes"
  | "chose"
  | "chooseEndless"
  | "hintStep"
  | "hintChoose"
  | "hintAsk";

/** Answering questions. */
type AskKeys = "pickWrong" | "pickRaked" | "pickGhost" | "optionWrong";

/** Hover notes. */
type NoteKeys =
  | "notePan"
  | "notePanRaked"
  | "noteHead"
  | "noteClue"
  | "noteGhost"
  | "noteFlag"
  | "noteUndo"
  | "noteHint"
  | "noteOption"
  | "notePick";

/** Shared wording. */
type MiscellaneousKeys = "listJoin" | "none" | "cardIntro" | "winNote" | "losePatience";

export type Labels = Record<HudKeys | SignKeys | LaneKeys | StepKeys | AskKeys | NoteKeys | MiscellaneousKeys, string>;
