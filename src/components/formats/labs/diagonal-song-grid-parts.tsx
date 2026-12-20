import { constant, map, range, size } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagonalNames } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import type { Bit, Book } from "./diagonal-math";
import { diagonal } from "./DiagonalLabs.styles";

export const bitTone = (bit: Bit) => (bit === 1 ? "strike" : "rest");

interface TuneRowProps {
  readonly beats: number;
  readonly built: number;
  readonly tune: Bit[];
  readonly isPickedDone: boolean;
  readonly picked: number | null;
  readonly names: DiagonalNames;
  readonly book: Book;
  readonly columnStyle: { gridTemplateColumns: string };
}

export const whenNotReady = () => "none" as const;

export const whenClash = () => "clash" as const;

const otherwiseTune = () => "tune" as const;

/** The new tune, different from every song at one beat. */
export function TuneRow({ beats, built, tune, isPickedDone, picked, names, book, columnStyle }: TuneRowProps) {
  const rows = size(book);
  const renderTuneCell = (beat: number) => {
    const isReady = beat <= built;
    const otherBit = tune[beat - 1];
    const bit = isReady && otherBit !== undefined ? bitTone(otherBit) : "unknown";
    const mark = match({ isReady, isClash: isPickedDone && picked === beat })
      .with({ isReady: false }, whenNotReady)
      .with({ isClash: true }, whenClash)
      .otherwise(otherwiseTune);
    const tuneText = match({ isReady, isPastLastSong: beat > rows })
      .with({ isReady: true }, constant(otherBit))
      .with({ isPastLastSong: true }, constant(names.unknownMark))
      .otherwise(constant(""));
    const tuneKey = `t${beat}`;
    return (
      <span key={tuneKey} className={diagonal.beat({ bit, mark })}>
        {tuneText}
      </span>
    );
  };
  const tuneCells = map(range(1, beats + 1), renderTuneCell);
  return (
    <div className={diagonal.tuneRow()}>
      <div className={diagonal.grid()} style={columnStyle}>
        <span className={diagonal.tuneHead()}>
          <RichMathText text={names.tuneName} />
        </span>
        {tuneCells}
      </div>
    </div>
  );
}
