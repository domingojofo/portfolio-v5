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

const TOP = "You’re in";
const LEFT = "CALLOUSED";
const RIGHT = "HANDS";

// Where each part sits on the stage's 0..1 (0 = the stage pins, 1 = the end of the stage; the footer dissolve runs
// from HomePage's dissolveStart, 0.82, to 0.98)
const T = {
  dark: [0, 0.07], // clear to dark, while the last of ElevenLabs fades under it
  close: [0.03, 0.3], // the halves travel in and meet (eased out, like monolog's: fast, then settling)
  letters: [0.03, 0.18], // the letters fade in, staggered from the outside in
  card: [0.05, 0.22], // the card opens from its centre
  shine: [0.2, 0.7], // the shine crosses the line SHINE_PASSES times over this stretch, once the letters are in
  creep: [0.26, 0.68], // after they meet, the halves keep inching in over the card's edges as you scroll (monolog)
  para: [0.32, 0.5], // the paragraph rises from the bottom
};
const SHINE_PASSES = 2;
const FOOTER_AT = 0.68; // the footer behind the scene is only shown once the pixel edge is about to start
const PX = [0.7, 1]; // the pixel edge: the dark recedes upward over this stretch of the stage and rests as a band
// (Jofo, Dec 18: the footer "flashed" in) the words go first, before the edge moves, and the edge then climbs at about
// the speed of the scroll (eased a little) and glides with the scene's smoothing instead of jumping with each wheel step
const WORDS_OUT = [0.64, 0.7];
const PX_BAND = 120; // px the band rests at, at the top of the footer (Jofo's Footer D values below)
const PX_OPT = { speed: 0.6, wave: 0.95, jag: 0.55, flicker: 1.4, holes: 0.5, scatter: 0.4, depth: 0.5, push: 1 };
const DARK = "14,17,20";
const CYCLE_MS = 650; // the card flicks to the next piece on a timer, as monolog's does
const RESIZE_MS = 240; // how long the card takes to take the next piece's shape
const BOX = { w: 4.6, h: 3.3 }; // the largest the card gets, in em of the line
const SMOOTH = 0.35; // the scene eases toward the scroll position each frame, so it glides instead of stepping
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
  const top = useRef<HTMLSpanElement>(null);
  const shineT = useRef<HTMLSpanElement>(null);
  const field = useRef<HTMLCanvasElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const noise = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const para = useRef<HTMLParagraphElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const shineL = useRef<HTMLSpanElement>(null);
  const shineR = useRef<HTMLSpanElement>(null);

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
    const lettersT = Array.from(top.current!.querySelectorAll<HTMLElement>("[data-l]"));
    const lettersL = Array.from(left.current!.querySelectorAll<HTMLElement>("[data-l]"));
    const lettersR = Array.from(right.current!.querySelectorAll<HTMLElement>("[data-l]"));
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
      const c = card.current, f = fit(i);
      if (!c) return; // an image can finish decoding after the scene has gone (e.g. the phone swaps layouts)
      c.style.width = `${f.w.toFixed(3)}em`;
      c.style.height = `${f.h.toFixed(3)}em`;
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

    // Letters fade in from the outer ends toward the middle (monolog: each letter from 80px out, slightly squashed).
    // Each letter's last written value is kept, so a settled letter is never touched again.
    const lastS = new Map<HTMLElement, number>();
    const letters = (list: HTMLElement[], t: number, dir: number, fromEnd: boolean) => {
      const n = list.length;
      list.forEach((l, i) => {
        const k = fromEnd ? n - 1 - i : i;
        const v = still ? 1 : ease(clamp(t * 1.8 - (k / n) * 0.8));
        const sv = Math.round(v * 200) / 200;
        if (lastS.get(l) === sv) return;
        lastS.set(l, sv);
        l.style.opacity = String(sv);
        l.style.transform = sv >= 1 ? "" : `translate(${(dir * 80 * (1 - sv)).toFixed(1)}px, 0) scale(1, ${(0.95 + 0.05 * sv).toFixed(3)})`;
      });
    };

    // sizes that only change on resize: read once, never mid-frame
    let em = 0, wL = 0, wR = 0, wT = 0, H = 0;
    const measure = () => {
      em = parseFloat(getComputedStyle(line.current!).fontSize) || 60;
      wL = left.current!.offsetWidth;
      wR = right.current!.offsetWidth;
      wT = top.current!.offsetWidth;
      H = el.offsetHeight;
    };
    // the page's own paper behind the scroll layer shows at the edges (the edge flare shifts the page a pixel), so it
    // darkens with the scene
    const paper = scroller.parentElement?.parentElement as HTMLElement | null;
    const paperWas = (paper && paper.style.backgroundColor) || "#D9D9D2"; // restored as it was (clearing it would blank the hero)
    let lastQ = -2, lastD = -1;
    // (Jofo, Dec 18) the dark eases toward where the scroll says it should be instead of jumping with it, and once
    // you head back up out of the scene it lifts all the way back to paper, so nothing is left dark behind the work
    let dShown = 0, dAt = 0, prevTarget = -1, leaving = false;
    const D_MS = 220; // time constant of that easing
    // While the scene holds the screen, the page's edge flare (an SVG displacement filter over the whole scroll layer)
    // and the blur strips are switched off: on the flat dark they barely show, and they cost most of each frame.
    const flareLayer = scroller.parentElement as HTMLElement | null;
    const strips = paper ? (Array.from(paper.children) as HTMLElement[]).filter((n) => n.style.zIndex === "1") : [];
    let calm = false, flareWas = "";
    const setCalm = (on: boolean) => {
      if (on === calm) return;
      calm = on;
      if (flareLayer) {
        if (on) {
          flareWas = flareLayer.style.filter;
          flareLayer.style.filter = "none";
        } else flareLayer.style.filter = flareWas;
      }
      strips.forEach((n) => (n.style.visibility = on ? "hidden" : ""));
    };

    // ---- You're in -> footer (Jofo, Dec 17-18, Footer D): the dark recedes upward as a live pixel edge and rests as
    // the footer's top band. The edge keeps moving (sines + a jag that re-rolls, flicker); the pointer pushes it.
    let pxT = 0, pxRaf = 0, pxLast = 0, pxW = 0, pxH = 0;
    let ptr: { x: number; y: number; t: number } | null = null;
    const pxSt: PxState = {};
    const g = field.current!.getContext("2d")!;
    const pxSize = () => {
      const c = field.current!, d = Math.min(2, window.devicePixelRatio || 1);
      pxW = el.offsetWidth; pxH = el.offsetHeight;
      c.width = pxW * d; c.height = pxH * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    // pxDrawn: the field holds a frame. The dark behind the scene only goes once it does, or the footer flashes
    // through for a frame (Jofo, Dec 18)
    let pxDrawn = false;
    const pxDraw = (now: number) => {
      pxLast = now;
      if (!pxW) pxSize();
      const k = pxT, e = 0.7 * k + 0.3 * k * k * (3 - 2 * k);
      const cell = pxW < 700 ? 8 : 11;
      pxEdgeDraw(g, pxW, pxH, pxH + 60 + (PX_BAND * (pxW < 700 ? 0.67 : 1) - pxH - 60) * e, now / 1000, { ...PX_OPT, cell, ptr: ptr && now - ptr.t < 2500 ? ptr : null, paper: "#D9D9D2" }, pxSt);
      pxDrawn = true;
    };
    const pxLoop = (now: number) => {
      if (pxT <= 0) { pxRaf = 0; pxDrawn = false; g.clearRect(0, 0, pxW, pxH); return; }
      pxRaf = requestAnimationFrame(pxLoop);
      if (now - pxLast < 30) return;
      pxDraw(now);
    };
    const pixel = (target: number) => {
      pxT = still ? (target >= PX[0] ? 1 : 0) : seg(target, PX);
      const f = still ? (target >= PX[0] ? 1 : 0) : seg(target, WORDS_OUT);
      words.current!.style.opacity = String(1 - f);
      words.current!.style.transform = f > 0 ? `translateY(${(-90 * f).toFixed(1)}px)` : "";
      words.current!.style.visibility = f >= 1 ? "hidden" : "";
      if (pxT > 0 && !pxDrawn) pxDraw(performance.now()); // the first frame of the field, before the dark goes
      const hide = pxT > 0 ? "hidden" : "";
      if (bg.current!.style.visibility !== hide) { bg.current!.style.visibility = hide; grain.current!.style.visibility = hide; }
      el.style.pointerEvents = pxT > 0 ? "none" : "";
      if (pxT > 0 && !pxRaf) pxRaf = requestAnimationFrame(pxLoop);
    };
    const onPtr = (e: PointerEvent) => { const b = el.getBoundingClientRect(); ptr = { x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }; };
    window.addEventListener("pointermove", onPtr, { passive: true });

    const render = () => {
      raf = 0;
      const span = stage.offsetHeight - scroller.clientHeight;
      const target = clamp((scroller.scrollTop - stage.offsetTop) / span);
      q = q < 0 || still ? target : lerp(q, target, SMOOTH);
      if (Math.abs(q - target) < 0.0005) q = target;
      if (footer) {
        const v = target >= FOOTER_AT ? "" : "hidden";
        if (footer.style.visibility !== v) footer.style.visibility = v;
      }
      reeling = q > T.card[0] && target > 0 && target < 1;
      setCalm(target > T.dark[1]); // stays calm through the footer so HUMAN SLOP sits still
      pixel(q);

      // 1. clear to dark over the last of the ElevenLabs row (eased in time, see dShown)
      if (prevTarget >= 0 && target < prevTarget && target < T.dark[1] + 0.03) leaving = true;
      else if (target > prevTarget || target >= T.dark[1] + 0.03) leaving = false;
      prevTarget = target;
      const dWant = leaving ? 0 : easeInOut(seg(q, T.dark));
      const now = performance.now(), dt = dAt ? Math.min(100, now - dAt) : 16;
      dAt = now;
      dShown = still ? dWant : dShown + (dWant - dShown) * (1 - Math.exp(-dt / D_MS));
      if (Math.abs(dWant - dShown) < 0.003) dShown = dWant;
      const d = dShown;
      if (d !== dWant) raf = requestAnimationFrame(render);
      else dAt = 0;
      if (d !== lastD) {
        lastD = d;
        bg.current!.style.backgroundColor = `rgba(${DARK},${d.toFixed(3)})`;
        grain.current!.style.opacity = d.toFixed(3);
        if (paper) paper.style.backgroundColor = d > 0 ? `rgb(${[217, 217, 210].map((v, i) => Math.round(lerp(v, [14, 17, 20][i], d))).join(",")})` : paperWas;
      }
      if (q === lastQ) return; // nothing else moved: write nothing
      lastQ = q;
      if (!em) measure();

      // 2. (Jofo, Dec 17) a small "You're in" drops in 5vh from the top; CALLOUSED comes in from the left and HANDS
      // from the right, letter by letter, and meet across the middle of the card, which opens from its centre
      const close = expoOut(seg(q, T.close));
      const creep = easeInOut(seg(q, T.creep)) * 0.06 * em;
      const travel = el.offsetWidth * 0.3 * (1 - close);
      const gap = 0.47 * em;
      const xL = -gap / 2 - travel + creep; // right edge of CALLOUSED, from the middle
      const xR = gap / 2 + travel - creep; // left edge of HANDS
      top.current!.style.transform = `translate(-50%, ${(-H * 0.45 - 80 * (1 - close)).toFixed(1)}px)`;
      left.current!.style.transform = `translate(calc(-100% + ${xL.toFixed(1)}px), -50%)`;
      right.current!.style.transform = `translate(${xR.toFixed(1)}px, -50%)`;
      const lt = seg(q, T.letters);
      letters(lettersT, lt, 0, false);
      letters(lettersL, lt, -1, false);
      letters(lettersR, lt, 1, true);
      card.current!.style.clipPath = `inset(${(50 * (1 - expoOut(seg(q, T.card)))).toFixed(2)}%)`;

      // 3. the shine: one light band crosses CALLOUSED HANDS (and You're in with it) with the scroll. It's a copy of
      // the words that only shows the band (background-clip: text), so a frame moves a few backgrounds, not letters.
      const sw = seg(q, T.shine) * SHINE_PASSES;
      const pass = easeInOut(still || sw >= SHINE_PASSES ? 1 : sw % 1);
      const band = (wL + wR) * 0.22;
      const x = lerp(xL - wL - band, xR + wR + band, pass);
      shineL.current!.style.backgroundPosition = `${(x - (xL - wL) - band / 2).toFixed(1)}px 0`;
      shineR.current!.style.backgroundPosition = `${(x - xR - band / 2).toFixed(1)}px 0`;
      shineL.current!.style.backgroundSize = shineR.current!.style.backgroundSize = `${band.toFixed(0)}px 100%`;
      const bT = wT * 0.5;
      shineT.current!.style.backgroundPosition = `${lerp(-bT, wT, pass).toFixed(1)}px 0`;
      shineT.current!.style.backgroundSize = `${bT.toFixed(0)}px 100%`;

      // 4. the paragraph rises from the bottom of the screen to just under the line
      const pa = ease(seg(q, T.para));
      const p = para.current!;
      p.style.opacity = clamp(pa * 1.6).toFixed(3);
      p.style.transform = `translateY(${((1 - pa) * 60).toFixed(1)}px)`;
      // keep going while the scene is still easing toward the scroll
      if (q !== target && !raf) raf = requestAnimationFrame(render);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    scroller.addEventListener("scroll", kick, { passive: true });
    const onResize = () => {
      em = 0;
      pxW = 0;
      lastQ = -2;
      kick();
    };
    window.addEventListener("resize", onResize);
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
    // the words' widths depend on the fonts: measure again once they're in
    document.fonts?.ready.then(() => {
      em = 0;
      lastQ = -2;
      kick();
    });
    kick();
    return () => {
      scroller.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
      if (paper) paper.style.backgroundColor = paperWas;
      setCalm(false);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pxRaf);
      window.removeEventListener("pointermove", onPtr);
      clearInterval(timer);
      if (footer) footer.style.visibility = "";
    };
  }, []);

  const split = (s: string) =>
    Array.from(s).map((ch, i) => (
      <span key={i} data-l="1" style={{ display: "inline-block", whiteSpace: "pre", opacity: 0 }}>
        {ch}
      </span>
    ));
  // the shine layer over each half: the same words, showing only the light band
  const shine = (s: string, ref: React.RefObject<HTMLSpanElement | null>) => (
    <span ref={ref} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, whiteSpace: "pre", color: "transparent", WebkitTextFillColor: "transparent", backgroundImage: `linear-gradient(100deg, rgba(255,253,244,0) 0%, ${GLOW} 50%, rgba(255,253,244,0) 100%)`, backgroundRepeat: "no-repeat", backgroundSize: "0 100%", WebkitBackgroundClip: "text", backgroundClip: "text", pointerEvents: "none" }}>
      {s}
    </span>
  );
  const caps = { fontFamily: "var(--font-gelica), Georgia, serif", fontStyle: "italic", fontWeight: 300, fontSize: "1.12em", letterSpacing: "0.01em" } as const;
  const half = { position: "absolute", top: "50%", display: "inline-block", whiteSpace: "pre", fontKerning: "none", willChange: "transform" } as const; // no kerning, so the shine copy lines up with the split letters

  return (
    <div ref={root} style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: "'Public Sans', system-ui, sans-serif" }}>
      <div ref={bg} aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundColor: `rgba(${DARK},0)` }} />
      {/* a faint light grain on the dark, like the paper's on the hero */}
      <div ref={grain} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0, mixBlendMode: "screen", backgroundImage: GRAIN_LIGHT }} />

      {/* the pixel field: the dark that recedes into the footer's band (drawn only from the PX stretch on) */}
      <canvas ref={field} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />

      <div ref={words} style={{ position: "absolute", inset: 0 }}>
      {/* the card dead centre; CALLOUSED and HANDS close in on it; You're in sits 5vh from the top */}
      <h2 ref={line} aria-label="You’re in calloused hands" style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, margin: 0, color: TEXT, fontWeight: 400, fontSize: "clamp(30px, 4.7vw, 68px)", lineHeight: 1, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
        <span ref={card} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, translate: "-50% -50%", width: `${BOX.w}em`, height: `${BOX.h}em`, overflow: "hidden", background: "#1B2026", clipPath: "inset(50%)", transition: `width ${RESIZE_MS}ms cubic-bezier(.22,1,.36,1), height ${RESIZE_MS}ms cubic-bezier(.22,1,.36,1)` }}>
          {WORK_REEL.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} ref={(n) => { imgs.current[i] = n; }} src={src} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: i === 0 ? 1 : 0 }} />
          ))}
          {/* moving grain over the pieces */}
          <span ref={noise} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.55, mixBlendMode: "overlay", backgroundImage: GRAIN_CARD }} />
        </span>
        <span ref={top} aria-hidden="true" style={{ ...half, top: 0, left: 0, fontSize: "0.5em" }}>
          {split(TOP)}
          {shine(TOP, shineT)}
        </span>
        <span ref={left} aria-hidden="true" style={{ ...half, left: 0, ...caps }}>
          {split(LEFT)}
          {shine(LEFT, shineL)}
        </span>
        <span ref={right} aria-hidden="true" style={{ ...half, left: 0, ...caps }}>
          {split(RIGHT)}
          {shine(RIGHT, shineR)}
        </span>
      </h2>

      {/* the paragraph, 5vh from the bottom */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: "5%", display: "flex", justifyContent: "center", padding: "0 32px", pointerEvents: "none" }}>
        <p ref={para} style={{ margin: 0, maxWidth: 640, opacity: 0, textAlign: "center", fontSize: "clamp(15px, 1.45vw, 21px)", lineHeight: 1.55, fontWeight: 300, color: "rgba(233,233,228,0.72)", pointerEvents: "auto", willChange: "transform, opacity" }}>
          Ten years in, I still do the work with my own hands.
          <br />
          The tools keep changing. The care doesn’t.
        </p>
      </div>
      </div>
    </div>
  );
}

const GRAIN_LIGHT =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.96  0 0 0 0.07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const GRAIN_CARD =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

// ---- the pixel edge (same drawing as the canvas's Footer D / Home board) ----
type PxState = { tex?: HTMLCanvasElement; cell?: number; cols?: number; phase?: number[] };
type PxOpt = { cell: number; speed: number; wave: number; jag: number; flicker: number; holes: number; scatter: number; depth: number; push: number; ptr: { x: number; y: number } | null; paper: string };
function pxEdgeDraw(g: CanvasRenderingContext2D, W: number, H: number, base: number, clock: number, o: PxOpt, st: PxState) {
  const cell = o.cell;
  if (!st.tex) {
    const tx = document.createElement("canvas");
    tx.width = 720; tx.height = 450;
    const tg = tx.getContext("2d")!, im = tg.createImageData(720, 450);
    for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 22; im.data[i] = 14 + n; im.data[i + 1] = 17 + n; im.data[i + 2] = 20 + n; im.data[i + 3] = 255; }
    tg.putImageData(im, 0, 0);
    st.tex = tx;
  }
  const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
  if (st.cell !== cell || st.cols !== cols) { st.cell = cell; st.cols = cols; st.phase = Array.from({ length: cols }, () => Math.random() * 1000); }
  const hash = (a: number, b: number, c: number) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
  const t = clock * o.speed, tick = clock * o.flicker, wave = (o.wave * 10) / cell, tex = st.tex!, phase = st.phase!;
  g.clearRect(0, 0, W, H);
  const P = o.ptr, edge = new Array<number>(cols);
  for (let c = 0; c < cols; c++) {
    const cx = (c * cell) / 10;
    let e = base / cell + wave * (1.6 * Math.sin(cx * 0.045 + t * 0.6) + 1.1 * Math.sin(cx * 0.13 - t * 0.9 + 1.7)) + (hash(c, Math.floor(t * 1.5 + phase[c]), 3) - 0.5) * 1.4 * o.jag;
    if (P) { const dx = (c * cell - P.x) / 140, dy = (P.y - base) / 220; e -= ((3.2 * o.push * 10) / cell) * Math.exp(-dx * dx - dy * dy); }
    edge[c] = e;
  }
  g.save();
  g.beginPath();
  for (let c = 0; c < cols; c++) { const h = Math.max(0, Math.floor(edge[c] - 3)) * cell; if (h > 0) g.rect(c * cell, 0, cell, h); }
  g.clip();
  for (let ty = 0; ty < H; ty += 450) for (let tx = 0; tx < W; tx += 720) g.drawImage(tex, tx, ty);
  g.restore();
  for (let c = 0; c < cols; c++) {
    const e = edge[c], r0 = Math.max(0, Math.floor(e - 3)), r1 = Math.min(rows - 1, Math.floor(e + 1 + 8 * o.depth));
    for (let r = r0; r <= r1; r++) {
      const d = r - e, x = c * cell, y = r * cell;
      const h1 = hash(c, r, Math.floor(tick + hash(c, r, 1) * 6));
      if (d < 0) {
        if (h1 < 0.3 * o.holes * (1 + d / 3)) { g.fillStyle = o.paper; g.fillRect(x, y, cell, cell); }
        else g.drawImage(tex, (c * cell) % 700, (r * cell) % 430, cell, cell, x, y, cell, cell);
      } else {
        const p = (d < 1 ? 0.5 : 0.36 * Math.exp(-(d - 1) / (2.2 * o.depth))) * o.scatter;
        if (h1 < p) { g.fillStyle = d < 2 ? "#0E1114" : "rgba(14,17,20,0.85)"; g.fillRect(x, y, cell, cell); }
      }
    }
  }
}
