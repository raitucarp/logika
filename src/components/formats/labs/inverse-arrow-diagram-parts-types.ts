export interface SpellingNodeProps {
  readonly selected: string | null;
  readonly id: string;
  readonly lostSpellings: string[];
  readonly isReadOnly: boolean;
  readonly onSpelling: ((id: string) => void) | undefined;
  readonly unreached: string[];
  readonly rowIndex: number;
  readonly name: string;
}

export interface SignNodeProps {
  readonly lostSigns: string[];
  readonly id: string;
  readonly isReadOnly: boolean;
  readonly onSign: ((id: string) => void) | undefined;
  readonly rowIndex: number;
  readonly name: string;
}
