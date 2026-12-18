"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useScrollIn } from "@/lib/useScrollIn";

// A stat that counts up from 0 the first time it's on screen: the opening stats on load (after the
// copy has risen in), the later ones as they scroll in. The server render, no-JS and screen readers
// get the real value; a hidden copy of it holds the width so the row doesn't shift while counting.
// Reduced motion: no count.
const DURATION = 1400;
const AFTER_LOAD = 900;   // let .ab-rise land before the first count starts

export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const mounted = useRef(0);
  const seen = useScrollIn(ref, { amount: 0.6 });
  const parts = /^(\D*)(\d[\d,]*)(.*)$/.exec(value);
  const fmt = (n: number) => {
    const [, pre, digits, post] = parts!;
    return `${pre}${digits.includes(",") ? n.toLocaleString("en-US") : n}${post}`;
  };
  const still = () => !parts || matchMedia("(prefers-reduced-motion: reduce)").matches;

  useLayoutEffect(() => {
    mounted.current = performance.now();
    if (!still()) ref.current!.textContent = fmt(0);   // before first paint, so the final value never flashes
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fmt and still follow value
  }, [value]);

  useEffect(() => {
    if (!seen || still()) return;
    const el = ref.current!;
    const target = Number(parts![2].replace(/,/g, ""));
    const start = Math.max(performance.now(), mounted.current + AFTER_LOAD);
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / DURATION));
      el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fmt and still follow value
  }, [seen, value]);

  return (
    <span className="ab-num">
      <span className="ab-num-ghost" aria-hidden="true">{value}</span>
      <span className="ab-num-live" aria-hidden="true" ref={ref}>{value}</span>
      <span className="ab-sr">{value}</span>
    </span>
  );
}
