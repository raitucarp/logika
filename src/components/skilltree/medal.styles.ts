import { cva } from "class-variance-authority";

/**
 * A chapter drawn as a game medallion on the night sky (dark palette tokens): a metal frame,
 * a gem face coloured by status, a halo, and a label under it.
 */
const FACE = {
  "belum-terbit": "bg-[radial-gradient(circle_at_35%_30%,var(--bg-elevated),var(--bg-canvas))] text-ink-muted/60",
  "belum-siap": "bg-[radial-gradient(circle_at_35%_30%,var(--bg-subtle),var(--bg-canvas)_80%)] text-ink-muted",
  siap: "bg-[radial-gradient(circle_at_35%_30%,color-mix(in_oklab,var(--accent-secondary)_55%,var(--bg-elevated)),var(--bg-canvas))] text-ink",
  "jalan-pintas":
    "bg-[radial-gradient(circle_at_35%_30%,color-mix(in_oklab,var(--accent-gold)_45%,var(--bg-elevated)),var(--bg-canvas))] text-ink",
  dijejak:
    "bg-[radial-gradient(circle_at_35%_30%,color-mix(in_oklab,var(--accent-secondary)_85%,white),var(--accent-secondary)_60%,var(--bg-canvas))] text-ink",
  dipahami:
    "bg-[radial-gradient(circle_at_35%_30%,color-mix(in_oklab,var(--accent-primary)_75%,white),var(--accent-primary)_55%,var(--bg-canvas))] text-ink",
  dikuasai:
    "bg-[radial-gradient(circle_at_35%_30%,color-mix(in_oklab,var(--accent-gold)_60%,white),var(--accent-gold)_55%,color-mix(in_oklab,var(--accent-gold)_40%,black))] text-canvas",
} as const;

const HALO = {
  "belum-terbit": "opacity-0",
  "belum-siap": "opacity-0",
  siap: "bg-[radial-gradient(circle,var(--accent-secondary)_35%,transparent_70%)] opacity-70 motion-safe:animate-pulse",
  "jalan-pintas":
    "bg-[radial-gradient(circle,var(--accent-gold)_35%,transparent_70%)] opacity-60 motion-safe:animate-pulse",
  dijejak: "bg-[radial-gradient(circle,var(--accent-secondary)_40%,transparent_70%)] opacity-80",
  dipahami: "bg-[radial-gradient(circle,var(--accent-primary)_40%,transparent_70%)] opacity-90",
  dikuasai: "bg-[radial-gradient(circle,var(--accent-gold)_45%,transparent_72%)] opacity-100",
} as const;

export const medal = cva(
  "group absolute rounded-full transition-[opacity,transform] duration-200 hover:z-10 hover:scale-110 focus-visible:z-10 focus-visible:scale-110 focus-visible:outline-none",
  {
    variants: {
      dimmed: { true: "opacity-20", false: "opacity-100" },
      faded: { true: "opacity-75", false: "" },
      selected: { true: "z-10 scale-115", false: "" },
    },
    defaultVariants: { dimmed: false, faded: false, selected: false },
  }
);

/**
 * The halo is a soft radial gradient rather than a blurred disc: a CSS blur is drawn again on every frame of the
 * pulse and of every zoom, which made the whole tree heavy even while it sat still.
 */
export const medalHalo = cva("pointer-events-none absolute -inset-5 rounded-full", {
  variants: { status: HALO },
  defaultVariants: { status: "belum-siap" },
});

/** The frame: thick gold for keystones, gold for notables, bronze for small passives; iron while unpublished. */
export const medalFrame = cva(
  "relative flex h-full w-full items-center justify-center rounded-full shadow-[0_6px_16px_rgba(0,0,0,0.55)]",
  {
    variants: {
      size: {
        keystone:
          "p-[5px] bg-[conic-gradient(from_200deg,var(--accent-gold),color-mix(in_oklab,var(--accent-gold)_35%,white),var(--accent-gold),color-mix(in_oklab,var(--accent-gold)_45%,black),var(--accent-gold))]",
        notable:
          "p-[4px] bg-[conic-gradient(from_200deg,var(--accent-gold),color-mix(in_oklab,var(--accent-gold)_40%,white),color-mix(in_oklab,var(--accent-gold)_50%,black),var(--accent-gold))]",
        small:
          "p-[3px] bg-[conic-gradient(from_200deg,color-mix(in_oklab,var(--accent-gold)_60%,var(--accent-primary)),color-mix(in_oklab,var(--accent-gold)_45%,white),color-mix(in_oklab,var(--accent-gold)_40%,black))]",
      },
      unpublished: { true: "opacity-50", false: "" },
      selected: { true: "ring-4 ring-primary ring-offset-2 ring-offset-canvas", false: "" },
    },
    defaultVariants: { size: "small", unpublished: false, selected: false },
  }
);

export const medalFace = cva(
  "flex h-full w-full items-center justify-center rounded-full shadow-[inset_0_2px_6px_rgba(255,255,255,0.25),inset_0_-4px_10px_rgba(0,0,0,0.6)] ring-1 ring-black/50",
  {
    variants: {
      status: FACE,
      optional: { true: "outline-dashed outline-2 -outline-offset-4 outline-gold/50", false: "" },
    },
    defaultVariants: { status: "belum-siap", optional: false },
  }
);

/** The chapter's class picture, one cell of the 9 × 9 sprite sheet, cut to the round face. */
export const medalPicture = cva(
  "h-full w-full rounded-full bg-[url(/images/kelas/kelas-bab.webp)] bg-size-[900%_900%] bg-no-repeat shadow-[inset_0_2px_6px_rgba(255,255,255,0.25),inset_0_-4px_10px_rgba(0,0,0,0.6)]"
);

export const medalIcon = cva("", {
  variants: { size: { keystone: "h-12 w-12", notable: "h-9 w-9", small: "h-6 w-6" } },
  defaultVariants: { size: "small" },
});

/** Three gem sockets on the lower rim: dijejak, dipahami, dikuasai. */
export const medalPips = cva("absolute -bottom-2 left-1/2 flex -translate-x-1/2 gap-1");
export const medalPip = cva("h-2.5 w-2.5 rotate-45 border border-black/60", {
  variants: { filled: { true: "bg-gold shadow-[0_0_5px_var(--accent-gold)]", false: "bg-canvas" } },
  defaultVariants: { filled: false },
});

export const medalLabel = cva(
  "pointer-events-none absolute left-1/2 top-full mt-3 w-[136px] -translate-x-1/2 text-center font-bold leading-tight transition-opacity duration-200 [text-shadow:0_1px_3px_black,0_0_8px_black]",
  {
    variants: {
      size: {
        keystone: "font-display text-[19px] text-gold",
        notable: "text-[15.5px] text-ink",
        small: "text-[13px] text-ink-soft",
      },
      shown: { true: "opacity-100", false: "opacity-0" },
    },
    defaultVariants: { size: "small", shown: true },
  }
);
