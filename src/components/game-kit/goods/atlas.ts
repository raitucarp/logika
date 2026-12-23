/** A cell of an icon sheet: which sheet, and where on its 8 × 8 grid. */
export interface AtlasCell {
  readonly sheet: number;
  readonly row: number;
  readonly column: number;
}

/** A registered icon whose painted cell is still to come; a drawn stand-in shows until then. */
export const PENDING = "pending";
export type AtlasEntry = AtlasCell | typeof PENDING;

/** Icon sheets are 1024 px square, cut into 8 × 8 cells of 128 px. */
export const ICON_SHEET = { columns: 8, rows: 8, cell: 128, size: 1024 } as const;

const sheetPath = (sheet: number) => `/images/ikon/barang-${sheet}.webp`;

/**
 * Every good the games show, by the id their data writes. A new good must be listed here, painted or pending, or the
 * unit test fails: a new game or chapter cannot ship a good without a face.
 */
export const GOOD_CELLS: Readonly<Record<string, AtlasEntry>> = {
  pala: PENDING,
  cengkih: PENDING,
  kayumanis: PENDING,
  lada: PENDING,
  "bunga-lawang": PENDING,
  kunyit: PENDING,
  belimbing: PENDING,
  manggis: PENDING,
  rambutan: PENDING,
  mangga: PENDING,
};

/** The properties set-builder signs ask about, as emblems on the same sheets. */
export const PROPERTY_CELLS: Readonly<Record<string, AtlasEntry>> = {
  bintang: PENDING,
  bulat: PENDING,
  kuning: PENDING,
  ungu: PENDING,
  buah: PENDING,
  rempah: PENDING,
  genap: PENDING,
  sempurna: PENDING,
  semua: PENDING,
};

const isPainted = (entry: AtlasEntry | undefined): entry is AtlasCell => entry !== undefined && entry !== PENDING;

/** The page style that shows one cell of a sheet in a box of any size. */
export function cellStyle(entry: AtlasEntry | undefined) {
  if (!isPainted(entry)) return null;
  const { sheet, row, column } = entry;
  const { columns, rows } = ICON_SHEET;
  return {
    backgroundImage: `url(${sheetPath(sheet)})`,
    backgroundSize: `${columns * 100}% ${rows * 100}%`,
    backgroundPosition: `${(column / (columns - 1)) * 100}% ${(row / (rows - 1)) * 100}%`,
  };
}

/** How a WebGL texture of the whole sheet is shifted and scaled so a sprite shows only this cell. */
export function cellWindow(entry: AtlasEntry | undefined) {
  if (!isPainted(entry)) return null;
  const { row, column } = entry;
  const { columns, rows } = ICON_SHEET;
  return { repeat: [1 / columns, 1 / rows], offset: [column / columns, 1 - (row + 1) / rows] } as const;
}
