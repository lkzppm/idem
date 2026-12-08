/**
 * The slide deck's navigation, as pure functions: which slide a URL hash names, the hash for a
 * slide, and what a key press does. `components/presentation/deck.tsx` wires them to the page.
 */

/** What a key does in the deck. */
export type DeckAction = "next" | "prev" | "first" | "last" | "fullscreen";

/** Keep `i` on a slide that exists. */
export function clampSlide(i: number, count: number): number {
  if (count <= 0 || !Number.isFinite(i)) return 0;
  return Math.min(count - 1, Math.max(0, Math.trunc(i)));
}

/** `#3` → slide index 2. Anything that is not a slide number names no slide. */
export function slideFromHash(hash: string, count: number): number | undefined {
  const m = /^#?(\d{1,3})$/.exec(hash.trim());
  if (!m) return undefined;
  const n = Number(m[1]);
  return n >= 1 && n <= count ? n - 1 : undefined;
}

/** The hash for slide index `i` (1-based, so a link reads like the counter). */
export function hashFor(i: number): string {
  return `#${i + 1}`;
}

/**
 * The action for a key, or `null` for keys the deck leaves alone. Arrows, Page Up/Down, Space and
 * Enter move; Home and End jump; F toggles full screen. Shift+Space goes back, as in a page.
 */
export function keyAction(key: string, shift = false): DeckAction | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
    case "PageDown":
      return "next";
    case " ":
    case "Spacebar":
      return shift ? "prev" : "next";
    case "Enter":
      return "next";
    case "ArrowLeft":
    case "ArrowUp":
    case "PageUp":
    case "Backspace":
      return "prev";
    case "Home":
      return "first";
    case "End":
      return "last";
    case "f":
    case "F":
      return "fullscreen";
    default:
      return null;
  }
}
