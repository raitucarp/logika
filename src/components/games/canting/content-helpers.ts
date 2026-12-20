import { constant } from "lodash-es";
import { match } from "ts-pattern";
import { type Status } from "./rules";
import type { Labels } from "./types";

export const mark = ({ statusOk, statusOpen, statusBad }: Labels, status: Status) =>
  match(status)
    .with("ok", constant(statusOk))
    .with("open", constant(statusOpen))
    .with("bad", constant(statusBad))
    .exhaustive();

export const createPlainLine = (text: string) => ({ text });
