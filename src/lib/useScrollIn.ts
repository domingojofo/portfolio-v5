"use client";

import { useInView, type UseInViewOptions } from "motion/react";
import type { RefObject } from "react";

// The one scroll watcher. True once the element has scrolled into view (and stays true), or with
// `once: false`, true only while it's in view — for demos that should pause off screen.
// `amount` is how much of it must be showing (0–1, "some" or "all"); `margin` grows or shrinks the
// viewport like rootMargin ("300px" to start early, "0px 0px -50% 0px" to wait for mid-screen).
// For a watcher inside an effect (canvas loops, timers), use motion's `inView` the same way.
export type ScrollInOptions = {
  once?: boolean;
  amount?: number | "some" | "all";
  margin?: UseInViewOptions["margin"];
};

export function useScrollIn(ref: RefObject<Element | null>, { once = true, amount = "some", margin }: ScrollInOptions = {}) {
  return useInView(ref, { once, amount, margin });
}
