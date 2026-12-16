"use client";
// "You're in calloused hands": the work reveal at the end of the home page (Jofo, Dec 16; mechanic after the
// "We close that gap" section on bymonolog.com). It lives inside the pinned You're in layer of HomePage's stage and
// is driven by how far the stage has scrolled:
//   1. "You're [ ] in / calloused hands": a window opens between "You're" and "in" and starts flicking through work
//   2. the window grows into a big frame and keeps cycling (scroll and time both advance it), the words fall away
//   3. the frame goes, and the paper slowly fades to dark
//   4. "calloused hands" comes back as dark type with a shine running through it
//   5. a short paragraph in Jofo's voice
// After that the stage's pixel dissolve takes it into the footer (dissolveStart in HomePage).
// Everything is written straight to element styles each frame, so scrolling never re-renders React.
import React, { useEffect, useRef } from "react";

// The work pieces, cut one by one out of the Figma interview deck frame (without its background)
export const WORK_REEL = Array.from({ length: 22 }, (_, i) => `/v5/work-reel/${String(i + 1).padStart(2, "0")}.webp`);

// Where each part sits on the scene's own 0..1 (the scene ends where the footer dissolve starts)
const T = {
  open: [0.05, 0.2], // window opens in the headline
  grow: [0.24, 0.42], // window grows into the big frame, words fall away
  leave: [0.56, 0.66], // frame leaves
  dark: [0.56, 0.74], // paper to dark, slowly
  title: [0.68, 0.82], // "calloused hands" lands, shine sweeps through
  para: [0.82, 0.93], // paragraph
};
const SCENE_END = 0.8; // share of the stage the scene uses; HomePage's dissolveStart sits just after it
const PAPER = [217, 217, 210];
const DARK = [14, 17, 20];
const AUTO_MS = 650; // the reel also ticks on its own, so it keeps moving when the scroll rests

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const seg = (q: number, [a, b]: number[]) => clamp((q - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function CallousedHands() {
  const root = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLHeadingElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const count = useRef<HTMLSpanElement>(null);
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
    let raf = 0,
      shown = -1,
      auto = 0,
      lastTick = performance.now(),
      q = 0;

    const show = (i: number) => {
      i = ((i % WORK_REEL.length) + WORK_REEL.length) % WORK_REEL.length;
      if (i === shown) return;
      const prev = imgs.current[shown];
      if (prev) prev.style.visibility = "hidden";
      const next = imgs.current[i];
      if (next) next.style.visibility = "visible";
      shown = i;
      if (count.current) count.current.textContent = `${String(i + 1).padStart(2, "0")} / ${WORK_REEL.length}`;
    };

    const frameRect = () => {
      // the inline slot's box, in the scene's own pixels (the page can be scaled by the viewport switcher)
      const R = el.getBoundingClientRect();
      const k = R.width / el.offsetWidth || 1;
      const s = slot.current!.getBoundingClientRect();
      return { x: (s.left - R.left) / k, y: (s.top - R.top) / k, w: s.width / k, h: s.height / k, W: el.offsetWidth, H: el.offsetHeight };
    };

    const render = (now: number) => {
      raf = 0;
      const span = stage.offsetHeight - scroller.clientHeight;
      const P = (scroller.scrollTop - stage.offsetTop) / span;
      q = clamp(P / SCENE_END);

      const open = ease(seg(q, T.open));
      const grow = easeInOut(seg(q, T.grow));
      const leave = easeInOut(seg(q, T.leave));
      const d = easeInOut(seg(q, T.dark));
      const ti = ease(seg(q, T.title));
      const pa = ease(seg(q, T.para));

      // 1. the window opens between "You're" and "in" (the words part to make room)
      slot.current!.style.width = `${(open * 1.9).toFixed(3)}em`;
      slot.current!.style.marginRight = `${(open * 0.26).toFixed(3)}em`;
      // 2. the words fall away as the frame grows
      const w = words.current!;
      w.style.opacity = String(1 - ease(clamp(grow * 1.4)));
      w.style.filter = grow > 0 ? `blur(${(grow * 10).toFixed(2)}px)` : "";
      w.style.transform = `scale(${(1 - grow * 0.06).toFixed(4)})`;

      // the frame follows the slot, then grows into a big centred frame (3:2, inside the protected gutter)
      const r = frameRect();
      const bigW = Math.min(1100, r.W - 2 * Math.max(32, Math.min(184, r.W * 0.12)), (r.H - 200) * 1.5);
      const bigH = bigW / 1.5;
      const bx = (r.W - bigW) / 2,
        by = (r.H - bigH) / 2;
      const f = frame.current!;
      const x = lerp(r.x, bx, grow),
        y = lerp(r.y, by, grow),
        fw = lerp(r.w, bigW, grow),
        fh = lerp(r.h, bigH, grow);
      const sc = 1 - leave * 0.08;
      f.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      f.style.width = `${fw.toFixed(1)}px`;
      f.style.height = `${fh.toFixed(1)}px`;
      f.style.opacity = String(open <= 0.001 ? 0 : 1 - leave);
      f.style.scale = String(sc);
      f.style.filter = leave > 0 ? `blur(${(leave * 8).toFixed(2)}px)` : "";
      if (count.current) count.current.style.opacity = String(clamp((grow - 0.6) / 0.4) * (1 - leave));

      // the reel: scroll moves it (one piece per ~1.2% of the scene while it is on screen), and it ticks on its own
      const reeling = open > 0 && leave < 1;
      if (reeling && !still && now - lastTick > AUTO_MS) {
        auto++;
        lastTick = now;
      }
      const byScroll = Math.floor(clamp((q - T.open[0]) / (T.leave[0] - T.open[0])) * WORK_REEL.length * 1.6);
      show(byScroll + auto);

      // 3. paper to dark
      const c = PAPER.map((v, i) => Math.round(lerp(v, DARK[i], d)));
      bg.current!.style.backgroundColor = `rgb(${c.join(",")})`;
      dark.current!.style.opacity = String(d);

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

      // keep animating while the reel or the shine can still move on their own
      if ((reeling || (ti > 0 && !still)) && P > -0.5 && P < 1.2) raf = requestAnimationFrame(render);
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

  return (
    <div ref={root} style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: "'Public Sans', system-ui, sans-serif" }}>
      <div ref={bg} aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundColor: "#D9D9D2" }} />
      {/* the same paper grain as the hero; on the dark it turns into a faint lift instead */}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.7, mixBlendMode: "multiply", backgroundImage: GRAIN }} />
      <div ref={dark} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0, mixBlendMode: "screen", backgroundImage: GRAIN_LIGHT }} />

      {/* 1-2: "You're [work] in / calloused hands" */}
      <h2 ref={words} aria-label="You’re in calloused hands" style={{ position: "absolute", inset: 0, margin: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: "#1D344A", willChange: "opacity, filter, transform" }}>
        <span aria-hidden="true" style={{ display: "block", fontWeight: 400, fontSize: "clamp(44px, 6.7vw, 96px)", lineHeight: 1.05, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
          You’re <span ref={slot} style={{ display: "inline-block", width: 0, height: "0.74em", verticalAlign: "-0.04em" }} />in
        </span>
        <span aria-hidden="true" style={{ display: "block", fontFamily: "var(--font-gelica), Georgia, serif", fontStyle: "italic", fontWeight: 300, fontSize: "clamp(56px, 8.9vw, 128px)", lineHeight: 1.05, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
          calloused hands
        </span>
      </h2>

      {/* the work frame: starts as the slot in the headline, grows, cycles */}
      <div ref={frame} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, opacity: 0, overflow: "hidden", background: "#1D344A", transformOrigin: "50% 50%", willChange: "transform, width, height" }}>
        {WORK_REEL.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} ref={(n) => { imgs.current[i] = n; }} src={src} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", visibility: i === 0 ? "visible" : "hidden" }} />
        ))}
      </div>
      <span ref={count} aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: 40, transform: "translateX(-50%)", fontSize: 12, letterSpacing: "0.08em", color: "rgba(29,52,74,0.6)", opacity: 0, fontVariantNumeric: "tabular-nums" }}>
        01 / {WORK_REEL.length}
      </span>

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
