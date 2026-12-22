// Shared motion tokens. The CSS twins live at the top of globals.css (--ease-*, --dur-*): change
// a value in both places. The hero's word-scramble reveal keeps its own curves (lib/reveal.ts).

type Bezier = readonly [number, number, number, number];

export const ease = {
  /** The house curve: quick start, long soft landing. Entrances, hovers, most transitions. */
  out: [0.22, 1, 0.36, 1],
  /** Sheets and drawers, and anything that should feel weighty and physical (iOS-like). */
  sheet: [0.32, 0.72, 0, 1],
  /** Leaving: slow start, gone fast. */
  in: [0.55, 0, 0.75, 0.3],
  /** Moving from one resting place to another (pans, swaps). */
  inOut: [0.65, 0, 0.35, 1],
  /** A small overshoot for things that pop in (stickers, badges). */
  pop: [0.34, 1.56, 0.64, 1],
} as const satisfies Record<string, Bezier>;

/** Seconds */
export const duration = {
  fast: 0.2,      // colour, opacity, small state changes
  base: 0.45,     // UI moving a short way
  slow: 0.7,      // larger moves, chart morphs
  entrance: 0.8,  // content arriving on scroll
} as const;

/** Content arriving as it scrolls into view (ScrollIn) */
export const entrance = {
  distance: 24,   // px it rises from
  stagger: 0.08,  // s between siblings
} as const;
