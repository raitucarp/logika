import { type Answer } from "./rules";

export interface WhenAtHeightInput {
  y: number;
}

export interface WhenClueInput {
  index: number;
}

export interface WhenAnswerInput {
  answer: Answer;
}
