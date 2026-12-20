import React from "react";

/** Draws a token from what its pattern caught. */
export type DrawScriptedForm = (key: string, formMatch: RegExpMatchArray) => React.JSX.Element;

/** A pattern, and how a token of that shape is drawn. */
export type ScriptedForm = readonly [RegExp, DrawScriptedForm];

export type TokenTest = (token: string) => boolean;

export type TokenTone = "number" | "bracket" | "operator" | "symbol" | "variable";

export interface RichMathTextProps {
  readonly text: string;
  readonly className?: string;
}
