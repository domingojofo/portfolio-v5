"use client";
// "You're in calloused hands": the work reveal at the end of the home page (Jofo, Dec 16). The mechanic follows the
// "We close that gap" section on bymonolog.com: the two halves of the line come in from either side of the screen and
// close over a small card in the middle, which opens from its centre (clip-path) and flicks through the work.
// It lives inside the pinned You're in layer of HomePage's stage and is driven by how far the stage has scrolled.
// Order, as Jofo laid it out (Dec 16, second pass):
//   1. the stage pins while the ElevenLabs row is still on screen; the row fades out (HomePage's yiPrefade) while
//      this scene's background goes from clear to dark over it
//   2. "You're in" comes in from the left and "calloused hands" from the right, in light type, letter by letter, and
//      close in on the card, which opens from its centre
//   3. the card takes the shape of each piece (its width and height follow the image), so every piece shows whole,
//      with a moving grain over it
//   4. a shine runs through the words as you scroll
//   5. once the line and the card sit in the middle, the paragraph rises from the bottom
// After that the stage's pixel dissolve takes it into the footer (dissolveStart in HomePage).
// Everything is written straight to element styles each frame, so scrolling never re-renders React.
import React, { useEffect, useRef } from "react";

// The work pieces, cut one by one out of the Figma interview deck frame (without its background)
export const WORK_REEL = Array.from({ length: 22 }, (_, i) => `/v5/work-reel/${String(i + 1).padStart(2, "0")}.webp`);

const LEFT = "You’re in";
const RIGHT = "calloused hands";

// Where each part sits on the stage's 0..1 (0 = the stage pins, 1 = the end of the stage; the footer dissolve runs
// from HomePage's dissolveStart, 0.82, to 0.98)
const T = {
  dark: [0, 0.07], // clear to dark, while the last of ElevenLabs fades under it
  close: [0.03, 0.3], // the halves travel in and meet (eased out, like monolog's: fast, then settling)
  letters: [0.03, 0.18], // the letters fade in, staggered from the outside in
  card: [0.05, 0.22], // the card opens from its centre
  shine: [0.06, 0.7], // the shine crosses the line SHINE_PASSES times over this stretch
  para: [0.32, 0.5], // the paragraph rises from the bottom
};
const SHINE_PASSES = 2;
const FOOTER_AT = 0.68; // the footer behind the scene is only shown once the dissolve is about to start
const DARK = "14,17,20";
const CYCLE_MS = 650; // the card flicks to the next piece on a timer, as monolog's does
const RESIZE_MS = 240; // how long the card takes to take the next piece's shape
const BOX = { w: 4.6, h: 3.3 }; // the largest the card gets, in em of the line (the halves stop at its edges)
const SMOOTH = 0.3; // the scene eases toward the scroll position each frame, so it glides instead of stepping
const TEXT = "#D3D2CA"; // light type on the dark
const GLOW = "#FFFDF4"; // the shine's band

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const seg = (q: number, [a, b]: number[]) => clamp((q - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -8 * t));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function CallousedHands() {
  const root = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLHeadingElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const noise = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const para = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const scroller = el.closest(".hp-scroll") as HTMLElement | null;
    const stage = el.closest("[data-ch-stage]") as HTMLElement | null;
    if (!scroller || !stage) return;
    // the scene's section starts clear so the work shows through until the dark comes up, and the footer behind it
    // stays hidden until the dissolve
    const sec = el.parentElement as HTMLElement | null;
    if (sec) sec.style.background = "transparent";
    const footer = stage.querySelector("footer") as HTMLElement | null;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lettersL = Array.from(left.current!.querySelectorAll<HTMLElement>("[data-l]"));
    const lettersR = Array.from(right.current!.querySelectorAll<HTMLElement>("[data-l]"));
    const all = [...lettersL, ...lettersR];
    const aspect: number[] = WORK_REEL.map(() => 4 / 3); // width / height, filled in as each piece decodes
    let reeling = false;
    const tick = () => {
      if (!reeling || still) return;
      const now = performance.now();
      if (now - lastTick > CYCLE_MS) {
        show(shown + 1);
        lastTick = now;
      }
      noise.current!.style.backgroundPosition = `${Math.floor(Math.random() * 240)}px ${Math.floor(Math.random() * 240)}px`;
    };
    const timer = window.setInterval(tick, 110);
    let raf = 0,
      shown = 0,
      lastTick = performance.now(),
      q = -1; // the eased position; -1 = not placed yet

    // the card's size for a piece: as large as fits in BOX, at the piece's own shape
    const fit = (i: number) => {
      const a = aspect[i];
      return a >= BOX.w / BOX.h ? { w: BOX.w, h: BOX.w / a } : { w: BOX.h * a, h: BOX.h };
    };
    const size = (i: number) => {
      const c = card.current!, f = fit(i);
      c.style.width = `${f.w.toFixed(3)}em`;
      c.style.height = `${f.h.toFixed(3)}em`;
      c.style.marginTop = `${(-f.h / 2).toFixed(3)}em`;
    };
    const show = (i: number) => {
      i = ((i % WORK_REEL.length) + WORK_REEL.length) % WORK_REEL.length;
      if (i === shown) return;
      const prev = imgs.current[shown];
      if (prev) prev.style.opacity = "0";
      const next = imgs.current[i];
      if (next) next.style.opacity = "1";
      shown = i;
      size(i);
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

    const render = () => {
      raf = 0;
      const span = stage.offsetHeight - scroller.clientHeight;
      const target = clamp((scroller.scrollTop - stage.offsetTop) / span);
      q = q < 0 || still ? target : lerp(q, target, SMOOTH);
      if (Math.abs(q - target) < 0.0004) q = target;

      const d = easeInOut(seg(q, T.dark));
      const close = expoOut(seg(q, T.close));
      const lt = seg(q, T.letters);
      const open = expoOut(seg(q, T.card));
      const pa = ease(seg(q, T.para));

      // 1. clear to dark over the fading ElevenLabs row; the footer waits behind until the dissolve
      bg.current!.style.backgroundColor = `rgba(${DARK},${d.toFixed(3)})`;
      grain.current!.style.opacity = String(d);
      if (footer) footer.style.visibility = target >= FOOTER_AT ? "" : "hidden";

      // 2. the halves come in from 30% of the screen width out and meet at the card's edges
      const W = el.offsetWidth;
      const gap = W * 0.3 * (1 - close);
      left.current!.style.transform = `translateX(${(-gap).toFixed(1)}px)`;
      right.current!.style.transform = `translateX(${gap.toFixed(1)}px)`;
      letters(lettersL, lt, -1, false);
      letters(lettersR, lt, 1, true);

      // the card sits at the join and opens from its centre
      const c = card.current!;
      const lw = left.current!, rw = right.current!;
      const join = (lw.offsetLeft + lw.offsetWidth + rw.offsetLeft) / 2; // the join, not the line's middle
      c.style.left = `${join.toFixed(1)}px`;
      c.style.translate = "-50% 0";
      c.style.clipPath = `inset(${(50 * (1 - open)).toFixed(2)}%)`;

      // 3. the reel and the grain run on their own timer while the card is open (see tick)
      reeling = open > 0.02 && target > 0 && target < 1;

      // 4. the shine: one light band crosses the whole line, left to right, as you scroll. Each letter clips its own
      // slice of it (background-clip: text), placed by where the letter sits, so the band runs on across both halves.
      const sw = seg(q, T.shine) * SHINE_PASSES;
      const pass = still ? 1 : sw >= SHINE_PASSES ? 1 : sw % 1;
      // positions come from offsets (no layout reads mid-frame), plus each half's slide
      const lineW = lw.parentElement!.offsetWidth;
      const band = lineW * 0.14;
      const x = lerp(-band * 2, lineW + band * 2, easeInOut(pass)); // the band's centre, from the line's left
      all.forEach((l) => {
        const half = l.parentElement === lw ? lw.offsetLeft - gap : rw.offsetLeft + gap;
        const bx = x - (half + l.offsetLeft);
        l.style.backgroundImage = `linear-gradient(100deg, ${TEXT} ${(bx - band).toFixed(1)}px, ${GLOW} ${bx.toFixed(1)}px, ${TEXT} ${(bx + band).toFixed(1)}px)`;
      });

      // 5. the paragraph rises from the bottom of the screen to just under the line
      const p = para.current!;
      p.style.opacity = String(clamp(pa * 1.6));
      p.style.transform = `translateY(${((1 - pa) * el.offsetHeight * 0.5).toFixed(1)}px)`;
      // keep going while the scene is still easing toward the scroll
      if (q !== target) raf = requestAnimationFrame(render);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    scroller.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    // decode every piece up front so the reel never shows a blank frame, and learn its shape
    WORK_REEL.forEach((src, i) => {
      const im = new Image();
      im.src = src;
      const learn = () => {
        if (im.naturalWidth && im.naturalHeight) aspect[i] = im.naturalWidth / im.naturalHeight;
        if (i === shown) size(i);
      };
      (im.decode ? im.decode() : Promise.resolve()).then(learn, learn);
    });
    size(0);
    kick();
    return () => {
      scroller.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
      clearInterval(timer);
      if (footer) footer.style.visibility = "";
    };
  }, []);

  const split = (s: string) =>
    Array.from(s).map((ch, i) => (
      <span key={i} data-l="1" style={{ display: "inline-block", whiteSpace: "pre", opacity: 0, color: TEXT, WebkitTextFillColor: "transparent", backgroundColor: TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", paddingBottom: "0.1em", marginBottom: "-0.1em", willChange: "transform, opacity" }}>
        {ch}
      </span>
    ));

  return (
    <div ref={root} style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: "'Public Sans', system-ui, sans-serif" }}>
      <div ref={bg} aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundColor: `rgba(${DARK},0)` }} />
      {/* a faint light grain on the dark, like the paper's on the hero */}
      <div ref={grain} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0, mixBlendMode: "screen", backgroundImage: GRAIN_LIGHT }} />

      {/* "You're in [card] calloused hands" on one line; the card sits at the join */}
      <h2 ref={line} aria-label="You’re in calloused hands" style={{ position: "absolute", inset: 0, margin: 0, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 400, fontSize: "clamp(30px, 4.7vw, 68px)", lineHeight: 1, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
        <span aria-hidden="true" style={{ position: "relative", display: "flex", alignItems: "center", gap: `${BOX.w + 0.5}em` }}>
          <span ref={card} style={{ position: "absolute", left: "50%", top: "50%", width: `${BOX.w}em`, height: `${BOX.h}em`, marginTop: `${-BOX.h / 2}em`, overflow: "hidden", background: "#1B2026", clipPath: "inset(50%)", transition: `width ${RESIZE_MS}ms cubic-bezier(.22,1,.36,1), height ${RESIZE_MS}ms cubic-bezier(.22,1,.36,1), margin-top ${RESIZE_MS}ms cubic-bezier(.22,1,.36,1)`, willChange: "clip-path" }}>
            {WORK_REEL.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} ref={(n) => { imgs.current[i] = n; }} src={src} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: i === 0 ? 1 : 0 }} />
            ))}
            {/* moving grain over the pieces */}
            <span ref={noise} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.55, mixBlendMode: "overlay", backgroundImage: GRAIN_CARD }} />
          </span>
          <span ref={left} style={{ position: "relative", display: "inline-block", willChange: "transform" }}>
            {split(LEFT)}
          </span>
          <span ref={right} style={{ position: "relative", display: "inline-block", fontFamily: "var(--font-gelica), Georgia, serif", fontStyle: "italic", fontWeight: 300, fontSize: "1.12em", willChange: "transform" }}>
            {split(RIGHT)}
          </span>
        </span>
      </h2>

      {/* the paragraph, under the line once it rises */}
      <div style={{ position: "absolute", left: 0, right: 0, top: "calc(50% + clamp(96px, 8.4vw, 132px))", display: "flex", justifyContent: "center", padding: "0 32px", pointerEvents: "none" }}>
        <p ref={para} style={{ margin: 0, maxWidth: 560, opacity: 0, textAlign: "center", fontSize: "clamp(17px, 1.45vw, 21px)", lineHeight: 1.55, fontWeight: 300, color: "rgba(233,233,228,0.72)", pointerEvents: "auto", willChange: "transform, opacity" }}>
          Ten years in, I still do the work with my own hands. I sketch it, prototype it, sit in on the research
          calls, and sweat the last two percent nobody asked for. The tools keep changing. The care doesn’t. Bring
          me the messy problem.
        </p>
      </div>
    </div>
  );
}

const GRAIN_LIGHT =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.96  0 0 0 0.07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const GRAIN_CARD =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
