"use client";
// "You're in calloused hands": the work reveal at the end of the home page (Jofo, Dec 16). The mechanic follows the
// "We close that gap" section on bymonolog.com: the two halves of the line come in from either side of the screen and
// close over a small card in the middle, which opens from its centre (clip-path) and flicks through the work.
// It lives inside the pinned You're in layer of HomePage's stage and is driven by how far the stage has scrolled:
//   1. "You're in" slides in from the left and "calloused hands" from the right, letter by letter, while the card opens
//   2. they close in until they just tuck over the card's edges (wider than monolog's full overlap, so the ink stays
//      readable on the paper), and the card keeps cycling
//   3. the line and the card go, and the paper slowly fades to dark
//   4. "calloused hands" comes back as dark type with a shine running through it
//   5. a short paragraph in Jofo's voice
// After that the stage's pixel dissolve takes it into the footer (dissolveStart in HomePage).
// Everything is written straight to element styles each frame, so scrolling never re-renders React.
import React, { useEffect, useRef } from "react";

// The work pieces, cut one by one out of the Figma interview deck frame (without its background)
export const WORK_REEL = Array.from({ length: 22 }, (_, i) => `/v5/work-reel/${String(i + 1).padStart(2, "0")}.webp`);

const LEFT = "You’re in";
const RIGHT = "calloused hands";

// Where each part sits on the scene's own 0..1 (the scene ends where the footer dissolve starts)
const T = {
  close: [0.0, 0.34], // the halves travel in and meet (eased out, like monolog's: fast, then settling)
  letters: [0.02, 0.2], // the letters fade in, staggered from the outside in
  card: [0.02, 0.3], // the card opens from its centre
  leave: [0.5, 0.6], // the line and the card leave
  dark: [0.52, 0.72], // paper to dark, slowly
  title: [0.66, 0.8], // "calloused hands" lands, shine sweeps through
  para: [0.8, 0.92], // paragraph
};
const SCENE_END = 0.8; // share of the stage the scene uses; HomePage's dissolveStart sits just after it
const PAPER = [217, 217, 210];
const DARK = [14, 17, 20];
const CYCLE_MS = 550; // the card flicks to the next piece on a timer, as monolog's does
const SMOOTH = 0.14; // the scene eases toward the scroll position each frame, so it glides instead of stepping

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const seg = (q: number, [a, b]: number[]) => clamp((q - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -8 * t));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function CallousedHands() {
  const root = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLHeadingElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const dark = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const para = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const scroller = el.closest(".hp-scroll") as HTMLElement | null;
    const stage = el.closest("[data-ch-stage]") as HTMLElement | null;
    if (!scroller || !stage) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lettersL = Array.from(left.current!.querySelectorAll<HTMLElement>("[data-l]"));
    const lettersR = Array.from(right.current!.querySelectorAll<HTMLElement>("[data-l]"));
    let raf = 0,
      shown = 0,
      lastTick = performance.now(),
      q = -1; // the eased position; -1 = not placed yet

    const show = (i: number) => {
      i = ((i % WORK_REEL.length) + WORK_REEL.length) % WORK_REEL.length;
      if (i === shown) return;
      const prev = imgs.current[shown];
      if (prev) prev.style.opacity = "0";
      const next = imgs.current[i];
      if (next) next.style.opacity = "1";
      shown = i;
    };

    // Letters fade in from the outer ends toward the join (monolog: each letter from 80px out, slightly squashed)
    const letters = (list: HTMLElement[], t: number, dir: number, fromEnd: boolean) => {
      const n = list.length;
      list.forEach((l, i) => {
        const k = fromEnd ? n - 1 - i : i;
        const s = still ? 1 : ease(clamp(t * 1.8 - (k / n) * 0.8));
        l.style.opacity = String(s);
        l.style.transform = s >= 1 ? "" : `translate(${(dir * 80 * (1 - s)).toFixed(1)}px, 0) scale(1, ${(0.95 + 0.05 * s).toFixed(3)})`;
      });
    };

    const render = (now: number) => {
      raf = 0;
      const span = stage.offsetHeight - scroller.clientHeight;
      const target = clamp((scroller.scrollTop - stage.offsetTop) / span / SCENE_END);
      q = q < 0 || still ? target : lerp(q, target, SMOOTH);
      if (Math.abs(q - target) < 0.0004) q = target;

      const close = expoOut(seg(q, T.close));
      const lt = seg(q, T.letters);
      const open = expoOut(seg(q, T.card));
      const leave = easeInOut(seg(q, T.leave));
      const d = easeInOut(seg(q, T.dark));
      const ti = ease(seg(q, T.title));
      const pa = ease(seg(q, T.para));

      // 1-2. the halves come in from 30% of the screen width out and meet at the join
      const W = el.offsetWidth;
      const gap = W * 0.3 * (1 - close);
      left.current!.style.transform = `translateX(${(-gap).toFixed(1)}px)`;
      right.current!.style.transform = `translateX(${gap.toFixed(1)}px)`;
      letters(lettersL, lt, -1, false);
      letters(lettersR, lt, 1, true);

      // the card sits behind the join and opens from its centre
      const c = card.current!;
      const lw = left.current!, rw = right.current!;
      c.style.left = `${((lw.offsetLeft + lw.offsetWidth + rw.offsetLeft) / 2).toFixed(1)}px`; // the join, not the line's middle
      const inset = 50 * (1 - open);
      c.style.clipPath = `inset(${inset.toFixed(2)}%)`;
      c.style.opacity = String(1 - leave);
      c.style.scale = String(1 - leave * 0.08);

      // 3. the line leaves (blurs out), the paper turns dark
      const L = line.current!;
      L.style.opacity = String(1 - leave);
      L.style.filter = leave > 0 ? `blur(${(leave * 10).toFixed(2)}px)` : "";
      const col = PAPER.map((v, i) => Math.round(lerp(v, DARK[i], d)));
      bg.current!.style.backgroundColor = `rgb(${col.join(",")})`;
      dark.current!.style.opacity = String(d);

      // the reel flicks on a timer while the card is open
      const reeling = open > 0.02 && leave < 1;
      if (reeling && !still && now - lastTick > CYCLE_MS) {
        show(shown + 1);
        lastTick = now;
      }

      // 4. "calloused hands" in dark type; the shine is a light band inside the letters (background-clip: text).
      // It sweeps left to right once with the scroll as the words land, then passes again every few seconds.
      // (background-position 100% puts the band just off the left edge, 0% just off the right.)
      const t = title.current!;
      t.style.opacity = String(ti);
      t.style.transform = `translateY(${((1 - ti) * 40).toFixed(1)}px)`;
      t.style.filter = ti < 1 ? `blur(${((1 - ti) * 12).toFixed(2)}px)` : "";
      const sweep = seg(q, [T.title[0] + 0.04, T.para[0] + 0.02]);
      let pos: number;
      if (sweep < 1 || still) pos = lerp(100, 0, still ? 1 : easeInOut(sweep));
      else {
        const k = ((now / 1000) % 5.5) / 5.5; // pass, then rest
        pos = k < 0.42 ? lerp(100, 0, easeInOut(k / 0.42)) : 0;
      }
      t.style.backgroundPosition = `${pos.toFixed(2)}% 0`;

      // 5. the paragraph
      const p = para.current!;
      p.style.opacity = String(pa);
      p.style.transform = `translateY(${((1 - pa) * 24).toFixed(1)}px)`;

      // keep going while the scene is still easing, or the reel or the shine can move on their own
      const onStage = target > 0 && target < 1;
      if (q !== target || ((reeling || ti > 0) && !still && onStage)) raf = requestAnimationFrame(render);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    scroller.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    // decode every piece up front so the reel never shows a blank frame
    WORK_REEL.forEach((src) => {
      const im = new Image();
      im.src = src;
      im.decode?.().catch(() => {});
    });
    kick();
    return () => {
      scroller.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
    };
  }, []);

  const split = (s: string) =>
    Array.from(s).map((ch, i) => (
      <span key={i} data-l="1" style={{ display: "inline-block", whiteSpace: "pre", opacity: 0, willChange: "transform, opacity" }}>
        {ch}
      </span>
    ));

  return (
    <div ref={root} style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: "'Public Sans', system-ui, sans-serif" }}>
      <div ref={bg} aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundColor: "#D9D9D2" }} />
      {/* the same paper grain as the hero; on the dark it turns into a faint lift instead */}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.7, mixBlendMode: "multiply", backgroundImage: GRAIN }} />
      <div ref={dark} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0, mixBlendMode: "screen", backgroundImage: GRAIN_LIGHT }} />

      {/* 1-2: "You're in [card] calloused hands" on one line; the card sits behind the join */}
      <h2 ref={line} aria-label="You’re in calloused hands" style={{ position: "absolute", inset: 0, margin: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#1D344A", fontWeight: 400, fontSize: "clamp(30px, 4.7vw, 68px)", lineHeight: 1, letterSpacing: "-0.02em", whiteSpace: "nowrap", willChange: "opacity, filter" }}>
        <span aria-hidden="true" style={{ position: "relative", display: "flex", alignItems: "center", gap: "3.2em" }}>
          <span ref={card} style={{ position: "absolute", left: "50%", top: "50%", width: "3.6em", height: "2.9em", marginLeft: "-1.8em", marginTop: "-1.45em", overflow: "hidden", background: "#1D344A", clipPath: "inset(50%)", willChange: "clip-path" }}>
            {WORK_REEL.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} ref={(n) => { imgs.current[i] = n; }} src={src} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: i === 0 ? 1 : 0 }} />
            ))}
          </span>
          <span ref={left} style={{ position: "relative", display: "inline-block", willChange: "transform" }}>
            {split(LEFT)}
          </span>
          <span ref={right} style={{ position: "relative", display: "inline-block", fontFamily: "var(--font-gelica), Georgia, serif", fontStyle: "italic", fontWeight: 300, fontSize: "1.12em", willChange: "transform" }}>
            {split(RIGHT)}
          </span>
        </span>
      </h2>

      {/* 4-5: on the dark */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 32px", pointerEvents: "none" }}>
        <h2 ref={title} style={{ margin: 0, opacity: 0, fontFamily: "var(--font-gelica), Georgia, serif", fontStyle: "italic", fontWeight: 300, fontSize: "clamp(56px, 11vw, 168px)", lineHeight: 1, letterSpacing: "-0.025em", padding: "0 0.08em 0.12em", whiteSpace: "nowrap", color: "#2B3238", WebkitTextFillColor: "transparent", backgroundColor: "#2B3238", backgroundImage: SHINE, backgroundSize: "260% 100%", backgroundRepeat: "no-repeat", backgroundPosition: "100% 0", WebkitBackgroundClip: "text", backgroundClip: "text", willChange: "opacity, transform, filter" }}>
          calloused hands
        </h2>
        <p ref={para} style={{ margin: "40px 0 0", maxWidth: 560, opacity: 0, fontSize: "clamp(17px, 1.45vw, 21px)", lineHeight: 1.55, fontWeight: 300, color: "rgba(233,233,228,0.72)", pointerEvents: "auto" }}>
          Ten years in, I still do the work with my own hands. I sketch it, prototype it, sit in on the research
          calls, and sweat the last two percent nobody asked for. The tools keep changing. The care doesn’t. Bring
          me the messy problem.
        </p>
      </div>
    </div>
  );
}

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const GRAIN_LIGHT =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.96  0 0 0 0.07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
// dark type, with a soft warm-white band that the shine moves across
const SHINE =
  "linear-gradient(100deg, #2B3238 0%, #2B3238 38%, #4A5157 44%, #D8D3C6 50%, #4A5157 56%, #2B3238 62%, #2B3238 100%)";
