/**
 * Shared CVA (https://cva.style) style recipes.
 *
 * Conventions:
 * - Palette colours come from Tailwind tokens defined in `globals.css`
 *   (`bg-surface`, `text-ink-muted`, `border-line`, `bg-primary/15`, …);
 *   never `style={{ color: "var(--…)" }}` for static colours.
 * - Reusable looks live here; component-specific recipes live next to the
 *   component in a sibling `*.styles.ts` file.
 * - Compose with `cn(recipe({...}), className)` when overrides are needed.
 * - Inline `style` is reserved for truly dynamic values (computed positions,
 *   per-item data colours, transforms, Remotion/Three canvases).
 * - Custom classes in `globals.css` (`.paper-card`, `.paper-inset`, …) are
 *   unlayered, so they beat Tailwind utilities. To override one of their
 *   properties (e.g. the border colour of a done/unlocked card) use the
 *   important modifier, e.g. `border-secondary!`, and leave a short comment.
 * - Never put conflicting utilities in a recipe's base and its variants:
 *   cva concatenates and does not tailwind-merge (use a `weight` variant
 *   instead of `font-semibold` in the base, etc.).
 */
export * from "./surface";
export * from "./typography";
export * from "./controls";
export * from "./layout";
export * from "./tint";
export * from "./icon";
