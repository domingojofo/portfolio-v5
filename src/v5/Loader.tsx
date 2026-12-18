"use client";
// The loader (Jofo, Dec 18; explored on the canvas's Home board, Tweaks "Loader"):
//   1. black, then a paper column opens quickly in the middle, its sides a live pixel edge (the footer's, on its side)
//   2. a card opens from its centre and flicks through the work; "Loading" above it, "Goodies" below,
//      and the percentage counts up in the bottom left
//   3. at 100% the card closes, the words goo out and the percentage goes, all at once (no stagger)
//   4. the pixel panels part to the sides, and the hero's own load-in plays (HomePage waits for "v5-loader-reveal")
// Now on every screen (was phones only), the "Zipper" (Jofo, Dec 18, the canvas's latest loader): black from the start with the
// reel already cycling in the card; a 1px line climbs the middle with the load, the % riding just above it; 16vh under
// its tip the crack curves open, its sides the footer's live pixel edge; at 100% the tip runs off the top and the
// panels part.
// Plays once per browser session; skipped for reduced motion.
import React, { useEffect, useRef, useState } from "react";
import { WORK_REEL } from "./CallousedHands";

declare global {
  interface Window { __v5Loader?: string }
}

const T = { black: 250, open: 500, card: 500, load: 2400, hold: 150, out: 450, reveal: 900 }; // ms, the canvas defaults
const CYCLE = 180; // ms per piece in the card
const GOO = 12; // px of blur the words morph through
const PAPER = "#D9D9D2";
const KEY = "v5-loader-seen";
export const MOBILE = "(max-width: 760px)"; // the phone home (MobileHome) and the zipper loader

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const expo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const hash = (a: number, b: number, c: number) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };

function shouldPlay() {
  if (typeof window === "undefined") return true; // the server paints it black; the client decides
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (sessionStorage.getItem(KEY)) return false;
  } catch {}
  return true;
}

export default function Loader() {
  // decided during render, so HomePage (whose start() runs after this) knows to wait
  const [play] = useState(() => {
    const p = shouldPlay();
    if (typeof window !== "undefined") window.__v5Loader = p ? "running" : "done";
    return p;
  });
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const pct = useRef<HTMLDivElement>(null);
  const blur = useRef<SVGFEGaussianBlurElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    if (!play) {
      // already seen: hide at once, unmount on the next frame (the server sent the black cover)
      if (root.current) root.current.style.display = "none";
      const id = requestAnimationFrame(() => setGone(true));
      return () => cancelAnimationFrame(id);
    }
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    const el = root.current!, c = cv.current!;
    const W = el.clientWidth || window.innerWidth, H = el.clientHeight || window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = W * dpr; c.height = H * dpr;
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the dark: a subtle noise paper, drawn once
    const tex = document.createElement("canvas");
    tex.width = 720; tex.height = 450;
    const tg = tex.getContext("2d")!, im = tg.createImageData(720, 450);
    for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 22; im.data[i] = 14 + n; im.data[i + 1] = 17 + n; im.data[i + 2] = 20 + n; im.data[i + 3] = 255; }
    tg.putImageData(im, 0, 0);

    const small = W < 700;
    // (Jofo, Dec 18) the zipper on every screen, as on the canvas's official Home board (ldStyle "Zipper");
    // the slot loader below stays for reference but no longer plays
    const phone = window.matchMedia(MOBILE).matches;
    const zip: boolean = true;
    const slot = Math.min(320, W * 0.62), cell = small ? 8 : 11, wob = 1, scat = 0.5;
    const tOpen = T.black, tCard = zip ? T.black * 0.4 : tOpen + T.open * 0.7, tOut = tCard + T.load + T.hold, tReveal = tOut + T.out, tEnd = tReveal + T.reveal;
    const rows = Math.ceil(H / cell), phase = Array.from({ length: rows * 2 }, () => Math.random() * 1000);
    const wordEls = Array.from(words.current!.children) as HTMLElement[];

    // the reel
    // (Jofo, Dec 18) the card takes each piece's own shape, like the calloused hands card: it fits the piece whole
    // inside a box and changes size with every flick
    const boxW = phone ? Math.min(260, W * 0.62) : Math.max(200, Math.min(300, W * 0.2));
    const boxH = phone ? Math.min(220, H * 0.28) : Math.max(182, Math.min(260, W * 0.18));
    const fitCard = (i: number) => {
      const im = imgs.current[i], c = card.current;
      if (!im || !c || !im.naturalWidth) return;
      const a = im.naturalWidth / im.naturalHeight;
      const w = a >= boxW / boxH ? boxW : boxH * a, h = a >= boxW / boxH ? boxW / a : boxH;
      c.style.width = w.toFixed(0) + "px"; c.style.height = h.toFixed(0) + "px";
    };
    imgs.current.forEach((im, i) => { if (!im) return; im.style.objectFit = "contain"; if (i === 0) { if (im.complete) fitCard(0); else im.addEventListener("load", () => { if (shown === 0) fitCard(0); }, { once: true }); } });
    let shown = 0;
    const reel = window.setInterval(() => {
      const a = imgs.current[shown];
      shown = (shown + 1) % WORK_REEL.length;
      const b = imgs.current[shown];
      if (a) a.style.opacity = "0";
      if (b) b.style.opacity = "1";
      fitCard(shown);
    }, CYCLE);

    // zipper (canvas defaults: ldZipWidth 1, ldZipLead 16vh, ldZipCurve 480, ldPx* .5/.6/.4/.5/.4/1, pxSpeed .6)
    const Z = { zw: 0.5, lead: 0.16 * H, curve: Math.min(480, H * 0.57), pA: 0.5, pW: 0.6, pF: 1, pSp: 0.6 };
    const pJ = 0.4 * Z.pA, pH = 0.5 * Z.pA, pS = 0.4 * Z.pA;
    const tLoadEnd = tCard + T.load;
    let zipTip = 1e5;
    const texRow = (x0: number, x1: number, y: number) => { for (let x = x0; x < x1; x += 720) { const ww = Math.min(720, x1 - x); if (ww > 0) g.drawImage(tex, 0, y % 440, ww, cell, x, y, ww, cell); } };
    const drawZip = (t: number, clock: number, rv: number) => {
      const cx = W / 2;
      const lp0 = clamp((t - tCard) / T.load), le = lp0 < 1 ? (1 - Math.cos(lp0 * Math.PI)) / 2 : 1;
      const open = Math.max(Z.zw, slot / 2);
      const maxHalf = rv > 0 ? open + (W / 2 + 60 - open) * inOut(rv) : open;
      let tip = t < tCard + T.black * 0.6 ? H + 40 : H * (1 - le);
      const op = clamp((t - tLoadEnd) / (T.hold + T.out));
      if (op > 0) tip = -inOut(op) * (Z.lead + Z.curve + 40);
      zipTip = tip;
      if (rv > 0) tip = -1e5;
      if (rv <= 0) { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); } // paper in the crack until the page loads in
      for (let r = 0; r < rows; r++) {
        const y = r * cell, below = y + cell / 2 - tip;
        if (below <= 0) { texRow(0, W, y); continue; }
        const u = rv > 0 ? 1 : clamp((below - Z.lead) / Z.curve), sm = 1 - (1 - u) * (1 - u);
        const hg = rv > 0 ? maxHalf : Z.zw + (open - Z.zw) * sm;
        if (below <= Z.lead && rv <= 0) { texRow(0, Math.round(cx - Math.max(0.5, hg)), y); texRow(Math.round(cx + Math.max(0.5, hg)), W, y); continue; }
        for (let side = 0; side < 2; side++) {
          const e = hg / cell + Z.pW * (1.6 * Math.sin(r * 0.13 + clock * Z.pSp + side * 2.1) + 1.1 * Math.sin(r * 0.37 - clock * Z.pSp * 1.5 + 1.7 + side)) * 0.6
            + pJ * (hash(r, side, 11) - 0.5) * 1.6;
          const solid = Math.max(0, Math.floor(e + 2));
          if (side) texRow(Math.round(cx + solid * cell), W, y); else texRow(0, Math.round(cx - solid * cell), y);
          for (let k = Math.max(0, Math.floor(e - 3)); k < solid; k++) {
            const d = k - e, fl = Math.floor(clock * Z.pF + hash(r, k, 9 + side) * 6), h1 = hash(r * 3 + side, k, fl);
            const x = side ? cx + k * cell : cx - (k + 1) * cell;
            if (d >= 0) { if (h1 > 0.3 * pH) g.drawImage(tex, 0, 0, cell, cell, Math.round(x), y, cell, cell); }
            else if (h1 < (d > -1 ? 0.45 : 0.3 * Math.exp((d + 1) / 1.2)) * pS * 2) { g.fillStyle = "#0E1114"; g.fillRect(Math.round(x), y, cell, cell); }
          }
        }
      }
    };
    if (zip) {
      // the % is small, centred, riding above the line; light on the black, dark where the crack passes behind it
      Object.assign(pct.current!.style, { fontSize: "14px", fontWeight: "400", fontStyle: "normal", letterSpacing: "0.02em", left: "50%", top: "0px", bottom: "auto", translate: "-50% -100%", filter: "none" });
      wordEls.forEach((w) => (w.style.display = "none"));
    }

    let raf = 0, revealed = false;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = now - t0, clock = now / 1000;
      let half = (slot / 2) * expo(clamp((t - tOpen) / T.open));
      const rv = clamp((t - tReveal) / T.reveal);
      if (rv > 0) half = slot / 2 + (W / 2 + 60 - slot / 2) * inOut(rv);
      if (rv > 0 && !revealed) {
        revealed = true;
        window.__v5Loader = "done";
        window.dispatchEvent(new Event("v5-loader-reveal"));
        el.style.background = "transparent";
      }
      g.clearRect(0, 0, W, H);
      const cx = W / 2;
      if (zip) drawZip(t, clock, rv);
      if (!zip && rv <= 0 && half > 0) { g.fillStyle = PAPER; g.fillRect(cx - half - 40, 0, 2 * half + 80, H); }
      if (!zip) for (let r = 0; r < rows; r++) {
        for (let side = 0; side < 2; side++) {
          const ph = phase[r * 2 + side];
          const e = half / cell + wob * (1.2 * Math.sin(r * 0.11 + clock * 0.7 + side * 2) + 0.8 * Math.sin(r * 0.37 - clock * 1.1 + side)) + (hash(r, Math.floor(clock * 1.2 + ph), side) - 0.5) * 1.6 * wob;
          const from = Math.floor(Math.max(0, e + 2.5));
          const x0 = side ? cx + from * cell : 0, w0 = side ? W - x0 : cx - from * cell;
          if (w0 > 0) for (let x = x0; x < x0 + w0; x += 720) { const ww = Math.min(720, x0 + w0 - x); g.drawImage(tex, 0, (r * cell) % 440, ww, cell, x, r * cell, ww, cell); }
          // the breaking edge: a few cells either side, flickering
          for (let k = Math.max(0, Math.floor(e - 4)); k < Math.ceil(e + 2.5); k++) {
            const d = k - e, h1 = hash(r * 3 + side, k, Math.floor(clock * 1.4 + hash(r, k, 9) * 6));
            const x = side ? cx + k * cell : cx - (k + 1) * cell;
            if (d > 0) { if (h1 > 0.15) g.drawImage(tex, 0, 0, cell, cell, x, r * cell, cell, cell); }
            else if (h1 < (d > -1 ? 0.5 : 0.36 * Math.exp((d + 1) / 1.4)) * scat) { g.fillStyle = "#0E1114"; g.fillRect(x, r * cell, cell, cell); }
          }
        }
      }
      // card, words and percentage: in together, out together
      const cOpen = expo(clamp((t - tCard) / T.card)), cOut = inOut(clamp((t - tOut) / T.out));
      card.current!.style.clipPath = `inset(${(50 * (1 - cOpen * (1 - cOut))).toFixed(2)}%)`;
      const wIn = clamp((t - tCard) / (T.card * 1.2)), wv = wIn * (1 - cOut);
      blur.current?.setAttribute("stdDeviation", String(GOO * (1 - wv)));
      wordEls.forEach((w) => (w.style.opacity = String(clamp(wv * 1.4))));
      const lp = clamp((t - tCard) / T.load), eased = lp < 1 ? (1 - Math.cos(lp * Math.PI)) / 2 : 1;
      pct.current!.textContent = `${Math.round(eased * 100)}%`;
      pct.current!.style.opacity = String(clamp(wIn * 1.4) * (1 - cOut));
      if (zip) {
        pct.current!.style.top = Math.max(28, Math.min(H - 8, zipTip - 14)) + "px";
        if (!(zipTip < H && zipTip > -10)) pct.current!.style.opacity = "0";
      }
      if (t < tEnd) raf = requestAnimationFrame(frame);
      else setGone(true);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(reel);
      if (!revealed) { window.__v5Loader = "done"; window.dispatchEvent(new Event("v5-loader-reveal")); }
    };
  }, [play]);

  if (gone) return null;
  const cardW = "clamp(140px, 13.9vw, 200px)", cardH = "clamp(182px, 18vw, 260px)";
  return (
    <div ref={root} aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 1000, background: "#0E1114", pointerEvents: "none", fontFamily: "'Public Sans', system-ui, sans-serif" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="ld-goo" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur ref={blur} in="SourceGraphic" stdDeviation={GOO} result="b" />
          <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>
      <canvas ref={cv} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0 }}>
        <div ref={card} style={{ position: "absolute", left: 0, top: 0, translate: "-50% -50%", width: cardW, height: cardH, overflow: "hidden", background: "#0E1114", clipPath: "inset(50%)" }}>
          {WORK_REEL.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} ref={(n) => { imgs.current[i] = n; }} src={src} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: i === 0 ? 1 : 0 }} />
          ))}
        </div>
        <div ref={words} style={{ position: "absolute", left: 0, top: 0, filter: "url(#ld-goo)" }}>
          <span style={{ position: "absolute", left: 0, top: `calc(${cardH} / -2 - 14px)`, translate: "-50% -100%", whiteSpace: "nowrap", fontSize: 16, fontWeight: 300, fontStyle: "italic", color: "#1D344A", opacity: 0 }}>Loading</span>
          <span style={{ position: "absolute", left: 0, top: `calc(${cardH} / 2 + 14px)`, translate: "-50% 0", whiteSpace: "nowrap", fontSize: 16, fontWeight: 300, fontStyle: "italic", color: "#1D344A", opacity: 0 }}>Goodies</span>
        </div>
      </div>
      <div ref={pct} style={{ position: "absolute", left: "clamp(16px, 2.2vw, 32px)", bottom: 8, fontSize: "clamp(72px, 13.9vw, 200px)", lineHeight: 1, fontWeight: 200, fontStyle: "italic", letterSpacing: "-0.04em", color: "#D3D2CA", mixBlendMode: "difference", fontVariantNumeric: "tabular-nums", filter: "url(#ld-goo)", opacity: 0 }}>0%</div>
    </div>
  );
}
