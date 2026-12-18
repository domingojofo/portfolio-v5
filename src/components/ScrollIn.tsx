"use client";

import { MotionConfig, motion, type Variants } from "motion/react";
import { createElement, useRef } from "react";
import { duration, ease, entrance } from "@/lib/motion";
import { useScrollIn } from "@/lib/useScrollIn";

// A block that rises and fades in the first time it scrolls into view. Its <ScrollInItem>s (at
// any depth) follow one after another; with none, the block itself moves. Reduced motion: a plain
// fade, no movement. No JS: shown as is (layout.tsx).

const block: Variants = {
  hidden: { opacity: 0, y: entrance.distance },
  shown: { opacity: 1, y: 0, transition: { duration: duration.entrance, ease: ease.out, staggerChildren: entrance.stagger } },
};
const group: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: entrance.stagger } },
};
const item: Variants = {
  hidden: { opacity: 0, y: entrance.distance },
  shown: { opacity: 1, y: 0, transition: { duration: duration.entrance, ease: ease.out } },
};

type Tag = "div" | "section" | "figure" | "p" | "h2" | "h3" | "ul" | "li";
type Props = { as?: Tag; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLElement>;

/** `stagger`: hold still and let the ScrollInItems inside move instead */
export function ScrollIn({ as = "div", stagger = false, amount = 0.2, ...rest }: Props & { stagger?: boolean; amount?: number }) {
  const ref = useRef<HTMLElement>(null);
  // Tall blocks (a whole demo) can never be 20% on screen on a short phone, so they also go once
  // their top is a sixth of the way up the screen
  const shown = useScrollIn(ref, { amount, margin: "0px 0px -15% 0px" });
  const near = useScrollIn(ref, { margin: "0px 0px -60% 0px" });
  return (
    <MotionConfig reducedMotion="user">
      {createElement(motion[as] as React.ElementType, {
        ref, "data-scroll-in": "", variants: stagger ? group : block,
        initial: "hidden", animate: shown || near ? "shown" : "hidden", ...rest,
      })}
    </MotionConfig>
  );
}

export function ScrollInItem({ as = "div", ...rest }: Props) {
  return createElement(motion[as] as React.ElementType, { "data-scroll-in": "", variants: item, ...rest });
}
