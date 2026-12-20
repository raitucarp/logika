import { type Answer } from "./rules";

export interface WhenHouseAnswerInput {
  y: number;
}

export interface WhenTebakAndClueInput {
  readonly kind: "clue";
  readonly index: number;
}

export interface WhenTudingAndAnswerInput {
  readonly kind: "answer";
  readonly answer: Answer;
}

export interface WhenCobaAndMustahilInput {
  readonly kind: "mustahil";
}

export interface WhenHitungAndCardInput {
  readonly kind: "card";
  readonly index: number;
}

export interface WhenPilihAndPilihInput {
  readonly kind: "pilih";
  readonly index: number;
}
