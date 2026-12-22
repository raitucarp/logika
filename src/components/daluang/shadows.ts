/** Spread onto a mesh: it throws a shadow. */
export const CASTS_SHADOW = { castShadow: true } as const;
/** Spread onto a mesh: it catches the shadows of others. */
export const RECEIVES_SHADOW = { receiveShadow: true } as const;
/** Spread onto a mesh: it throws a shadow and catches the shadows of others. */
export const CASTS_AND_RECEIVES_SHADOW = { castShadow: true, receiveShadow: true } as const;
