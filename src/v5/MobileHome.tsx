/* eslint-disable @typescript-eslint/ban-ts-comment, @next/next/no-html-link-for-pages -- class component ported from the canvas board, like HomePage */
// @ts-nocheck
"use client";
// The home page on a phone (<= 760px): the "Mobile 1 v2" board on the jofo.design canvas (Jofo picked it, Dec 17;
// made the live phone layout Dec 18). Same story as the web home, one column:
//   header (logo, LET'S CHAT, menu) that hides on scroll down and comes back on scroll up
//   hero from halfway down the screen, three lines sized to fit, same goo load-in as web, then the info (word blur)
//   one row of three logos, one cell swapping at a time through a fixed endless loop (same order as web)
//   one swipe strip per project; media goo-reveal (the first on load, the rest when 40% of the strip is on screen)
//   the page eases from paper to dark while the ElevenLabs strip passes, then the phone "You're in / calloused hands"
//   scene, then the footer's live pixel edge recedes up into the same footer as web, with the credit line
//   the web flare + 4-layer blur at the bottom, and mirrored at the top once you scroll
// Everything per frame is written straight to element styles, so scrolling never re-renders React.
import React from "react";
import FooterCredit from "./FooterCredit";
import { WORK_REEL } from "./CallousedHands";
import "./footer.css";

// one endless loop, in this order (Jofo, Dec 18): Anchorage, Polygon, ElevenLabs, Immutable, Chipp, BMO, then the rest
const LOGOS = [
  ["Anchorage Digital", "anchorage", 343, 96], ["Polygon", "polygon", 576, 136], ["ElevenLabs", "elevenlabs", 746, 96],
  ["Immutable", "immutable", 288, 218], ["Chipp", "chipp", 336, 96], ["BMO", "bmo", 416, 160],
  ["Consensys", "consensys", 484, 182], ["RBC", "rbc", 310, 124], ["CIBC", "cibc", 430, 98], ["Socious", "socious", 368, 94],
  ["Saferoot", "saferoot", 402, 90], ["Dredd", "dredd", 504, 64], ["HaloDAO", "halodao", 440, 96], ["Arternal", "arternal", 430, 46],
].map(([name, f, w, h]) => ({ name, src: `/v5/logos/${f}.png`, ar: w / h }));

const PROJECTS = [
  { id: "anchorage", company: "Anchorage Digital", highlight: "Led USD banking, launching payments and interest that earned $1M in 3 months.", date: "Summer 2026", link: "",
    media: [{ video: "/v5/media/anchorage-tour.mp4", poster: "/v5/media/anchorage-tour-poster.jpg", alt: "Anchorage cash management app tour", ar: 16 / 9 },
      { img: "/v5/media/anchorage-tile-4.jpg", alt: "Trusted Destinations phone flow", ar: 1200 / 547 },
      { img: "/v5/media/anchorage-wallet.jpg", alt: "Virtual accounts charts", ar: 1200 / 433 }] },
  { id: "chipp", fullFirst: true, company: "Chipp.ai", highlight: "Employee #4, grew from brand consultant to Head of Design.", date: "2025", link: "/design/chipp",
    media: [{ video: "/v5/media/chipp-brand-reel.mp4#t=4", poster: "/v5/media/chipp-brand-reel-poster-4s.jpg", alt: "Chipp brand reel", ar: 1 },
      { img: "/v5/media/chipp-tile-3.jpg", alt: "Chipp brand system", ar: 1200 / 652 },
      { img: "/v5/media/chipp-playbook.jpg", alt: "Chipp brand playbook and RGD award", ar: 1200 / 689 },
      { img: "/v5/media/chipp-playbook-overview.jpg", alt: "Chipp brand playbook pages", ar: 16 / 9 }] },
  { id: "elevenlabs", company: "ElevenLabs", highlight: "Highlight TK", date: "Winter 2025", link: "",
    media: [{ video: "/v5/media/elevenlabs-hero.mp4", poster: "/v5/media/elevenlabs-hero-poster.jpg", alt: "ElevenLabs voice studio demo", ar: 16 / 9, zoom: 1.09 },
      { img: "/v5/media/elevenlabs-tile-2.jpg", alt: "ElevenLabs product", ar: 1200 / 675 },
      { img: "/v5/media/elevenlabs-tile-3.jpg", alt: "ElevenLabs detail", ar: 1200 / 780 }] },
];

// (Jofo, Dec 18) every picture whole, in one row, at its own shape (no cropping): one height, widths from the shape
const TILE_H = 220;
// (Jofo, Dec 18) every video autoplays: React leaves the muted attribute off the element, so iOS blocks autoplay
// unless it is set by hand before play()
const playMuted = (v: HTMLVideoElement | null) => {
  if (!v) return;
  v.muted = true; v.defaultMuted = true; v.setAttribute("muted", "");
  const go = () => { const r = v.play(); if (r) r.catch(() => {}); };
  go();
  if (v.readyState < 2) v.addEventListener("canplay", go, { once: true });
};
const CSS = ".m-scroll{scrollbar-width:none}.m-scroll::-webkit-scrollbar{display:none}.m-strip{scrollbar-width:none}.m-strip::-webkit-scrollbar{display:none}.m-strip:focus-visible{outline:2px solid #F8651B;outline-offset:2px}";
const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const SHINE = { position: "absolute", left: 0, top: 0, whiteSpace: "pre", backgroundImage: "linear-gradient(100deg, rgba(255,253,244,0) 0%, #FFFDF4 50%, rgba(255,253,244,0) 100%)", backgroundRepeat: "no-repeat", backgroundSize: "0 100%", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" };
const GELICA = "var(--font-gelica), Georgia, serif";

const mClamp = (v) => Math.max(0, Math.min(1, v));
const mSeg = (q, a, b) => mClamp((q - a) / (b - a));
const mExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -8 * t));
const mInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mOut = (t) => 1 - Math.pow(1 - t, 3);
const mMix = (a, b, t) => "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",") + ")";
const PAPER = [217, 217, 210], DARK = [14, 17, 20], INK = [29, 52, 74], LIGHT = [233, 233, 228];
const BLURS = [1.5, 3, 6, 12];
const blurStrip = (dir) => BLURS.map((b, i) => {
  const m = `linear-gradient(${dir}, transparent ${i * 25}%, #000 ${(i + 1) * 25}%)`;
  return <div key={i} style={{ position: "absolute", inset: 0, backdropFilter: `blur(${b}px)`, WebkitBackdropFilter: `blur(${b}px)`, WebkitMaskImage: m, maskImage: m }} />;
});

export default class MobileHome extends React.Component {
  constructor(props) {
    super(props);
    this.state = { menuOpen: false, tick: 0 };
    this.r = {}; this.blurs = []; this.lines = []; this.shown = 0; this.lastTick = 0; this.hy = 0;
    this.aspect = WORK_REEL.map(() => 4 / 3);
    this.revealed = {};
    this.ref = (k) => (this._refs || (this._refs = {}))[k] || (this._refs[k] = (el) => { if (el) this.r[k] = el; });
    this.onScroll = () => this.kick();
  }
  componentDidMount() {
    this.still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    WORK_REEL.forEach((src, i) => { const im = new Image(); im.src = src; const f = () => { if (im.naturalWidth) this.aspect[i] = im.naturalWidth / im.naturalHeight; }; (im.decode ? im.decode() : Promise.resolve()).then(f, f); });
    this.onResize = () => { this.size(); this.flareMap(); this.fit(); this.measure(); this.lastY = -1; this.kick(); };
    window.addEventListener("resize", this.onResize);
    this.size();
    this.flareMap();
    this.fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (this.dead) return; this.fit(); this.measure(); });
    this.timer = setInterval(() => this.reelTick(), 110);
    this.clock = setInterval(() => this.setState({ tick: Date.now() }), 15000);
    this.logoBuild();
    this.measure();
    // the loader (zipper on a phone) plays first; the load-in starts as its panels part
    const go = () => { if (!this.dead) this.intro(); };
    if (window.__v5Loader === "running") window.addEventListener("v5-loader-reveal", go, { once: true }); else go();
    this.kick();
  }
  componentWillUnmount() {
    this.dead = true;
    window.removeEventListener("resize", this.onResize);
    clearInterval(this.timer); clearInterval(this.clock); clearInterval(this.logoTimer);
    clearTimeout(this.t1); clearTimeout(this.t2); clearTimeout(this.t3);
    cancelAnimationFrame(this.raf); cancelAnimationFrame(this.gooRaf); cancelAnimationFrame(this.rvRaf); cancelAnimationFrame(this.pxRaf);
  }
  kick() { if (!this.raf) this.raf = requestAnimationFrame(() => this.frame()); }
  size() {
    const R = this.r;
    this.W = (R.root && R.root.clientWidth) || window.innerWidth;
    this.H = (R.root && R.root.clientHeight) || window.innerHeight;
    if (R.root) R.root.style.setProperty("--mh", this.H + "px");
    if (R.stage) R.stage.style.height = Math.round(3400 * this.H / 844) + "px";
    for (const im of [R.flareImg, R.flareTopImg]) if (im) { im.setAttribute("width", String(this.W)); im.setAttribute("height", String(this.H)); }
    if (R.pxCv) { this.pxG = null; this.pxDrawn = false; }
  }
  // the three lines share one size: as big as fits the column (about 36px on a 390 phone)
  fit() {
    const h = this.r.title;
    if (!h || !this.lines.length) return;
    h.style.fontSize = "40px";
    const widest = Math.max(...this.lines.map((l) => l.scrollWidth));
    const room = h.clientWidth || 350;
    h.style.fontSize = Math.min(40, Math.floor(40 * room / Math.max(1, widest) * 10) / 10) + "px";
  }
  // ---- load-in, same as web: each line rises out of its mask while its goo blur melts away (0.4s a line, 0.2s
  // apart), then the header, info words (word blur, all at once) and logos, then the first case study reveals ----
  intro() {
    const R = this.r;
    if (this.still) {
      this.lines.forEach((l) => { l.style.transform = "none"; l.style.filter = "none"; });
      [R.hdr, R.info, R.logoWall].forEach((e) => e && (e.style.opacity = "1"));
      this.reveal("anchorage");
      return;
    }
    this.t1 = setTimeout(() => {
      const dur = 400, gap = 200, g = 14;
      this.lines.forEach((el, i) => el.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: dur, delay: i * gap, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" }));
      const t0 = performance.now();
      const step = (now) => {
        let done = 0;
        for (let i = 0; i < 3; i++) {
          const k = mClamp((now - t0 - i * gap) / dur);
          if (this.blurs[i]) this.blurs[i].setAttribute("stdDeviation", String(g * (1 - k)));
          if (k >= 1) { done++; if (this.lines[i]) this.lines[i].style.filter = "none"; }
        }
        if (done < 3) this.gooRaf = requestAnimationFrame(step);
      };
      this.gooRaf = requestAnimationFrame(step);
      this.t2 = setTimeout(() => {
        this.secondary();
        this.t3 = setTimeout(() => this.reveal("anchorage"), 500);
      }, 2 * gap + dur - 200);
    }, 50);
  }
  secondary() {
    const R = this.r, D = 500;
    [R.hdr, R.info, R.logoWall].forEach((e) => { if (e) e.style.opacity = "1"; });
    if (R.hdr) R.hdr.animate([{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)" }], { duration: D, easing: "ease-out" });
    if (R.logoWall) R.logoWall.animate([{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)" }], { duration: D, easing: "ease-out" });
    if (R.info) R.info.querySelectorAll("[data-w]").forEach((w) => w.animate([{ opacity: 0, filter: "blur(6px)", transform: "translateY(4px)" }, { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" }], { duration: D, easing: "ease-out", fill: "backwards" }));
  }
  // ---- logos: one row of three; one cell at a time, in turn, swaps to the next logo in the loop that isn't already
  // on screen, with a blur cross-fade (web "Grid swap") ----
  logoBuild() {
    const root = this.r.logoWall;
    if (!root || this.cells) return;
    root.innerHTML = "";
    const line = "rgba(29,52,74,0.16)", CH = 64;
    const place = (im, l) => {
      let h = Math.sqrt(900 / l.ar), w = h * l.ar;
      if (w > 84) { w = 84; h = w / l.ar; }
      if (h > 30) { h = 30; w = h * l.ar; }
      Object.assign(im, { src: l.src, alt: l.name, draggable: false });
      Object.assign(im.style, { position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", display: "block", width: Math.round(w) + "px", height: Math.round(h) + "px" });
    };
    this.cells = LOGOS.slice(0, 3).map((l, i) => {
      const c = document.createElement("div");
      c.setAttribute("role", "listitem");
      Object.assign(c.style, { position: "relative", height: CH + "px", overflow: "hidden", borderTop: "1px solid " + line, borderBottom: "1px solid " + line, borderLeft: "1px solid " + line, borderRight: i === 2 ? "1px solid " + line : "none" });
      const im = document.createElement("img"); place(im, l); c.appendChild(im); root.appendChild(c);
      return { c, im, l };
    });
    if (this.still) return;
    let next = 3, cellAt = 0;
    const take = () => {
      const on = new Set(this.cells.map((c) => c.l.name));
      for (let k = 0; k < LOGOS.length; k++) { const l = LOGOS[next % LOGOS.length]; next++; if (!on.has(l.name)) return l; }
      return LOGOS[0];
    };
    this.logoTimer = setInterval(() => {
      const cell = this.cells[cellAt]; cellAt = (cellAt + 1) % 3;
      const l = take();
      const nx = document.createElement("img"); place(nx, l); cell.c.appendChild(nx);
      const old = cell.im, D = 900;
      old.animate([{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(8px)" }], { duration: D * 0.55, easing: "linear", fill: "forwards" });
      nx.animate([{ opacity: 0, filter: "blur(8px)" }, { opacity: 0, filter: "blur(8px)", offset: 0.35 }, { opacity: 1, filter: "blur(0px)" }], { duration: D, easing: "linear" });
      cell.im = nx; cell.l = l;
      setTimeout(() => old.remove(), D + 60);
    }, 2400);
  }
  // ---- work media: goo blobs melt together while the picture goes from blurred to sharp (web reveal) ----
  reveal(id) {
    if (this.revealed[id]) return;
    this.revealed[id] = performance.now();
    const row = this.r.work && this.r.work.querySelector('article[data-id="' + id + '"]');
    if (!row) return;
    const cap = row.querySelector("[data-cap]");
    if (cap) { cap.style.opacity = "1"; cap.style.filter = "blur(0px)"; cap.style.transform = "none"; }
    if (this.still) { this.finishRow(row); return; }
    row._tiles = Array.from(row.querySelectorAll("[data-tile]")).map((t) => {
      const im = new Image(); im.src = t.dataset.src;
      const cv = t.querySelector("canvas"), W = t.clientWidth || 200, H = t.clientHeight || 240;
      cv.width = W; cv.height = H;
      return { t, im, cv, W, H };
    });
    (this.live || (this.live = [])).push({ row, t0: performance.now() });
    if (!this.rvRaf) this.rvRaf = requestAnimationFrame((n) => this.revealStep(n));
  }
  finishRow(row) {
    row.querySelectorAll("[data-media]").forEach((m) => { m.style.opacity = "1"; });
    row.querySelectorAll("canvas[data-rv]").forEach((c) => { c.style.display = "none"; });
  }
  revealStep(now) {
    this.rvRaf = 0;
    const DUR = 1400, ST = 150;
    this.live = this.live.filter(({ row, t0 }) => {
      let all = true;
      row._tiles.forEach((x, j) => {
        const k = mClamp((now - t0 - j * ST) / DUR);
        if (k < 1) all = false;
        this.drawReveal(x, mOut(k), j + 1);
      });
      if (all) this.finishRow(row);
      return !all;
    });
    if (this.live.length) this.rvRaf = requestAnimationFrame((n) => this.revealStep(n));
  }
  canvas(k, w, h) {
    const c = (this.cv = this.cv || {})[k] || (this.cv[k] = document.createElement("canvas"));
    if (c.width < w) c.width = w; if (c.height < h) c.height = h;
    const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "none"; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, c.width, c.height);
    return [c, g];
  }
  drawReveal(x, e, seed) {
    const { cv, im, W, H } = x, ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    if (e <= 0) return;
    const QW = Math.ceil(W / 4), QH = Math.ceil(H / 4);
    const rnd = (n) => { const v = Math.sin((n + 1) * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
    const [L, lg] = this.canvas("layer", W, H);
    lg.fillStyle = "#BDBDB4"; lg.fillRect(0, 0, W, H);
    if (im.complete && im.naturalWidth) {
      const ar = W / H, iar = im.naturalWidth / im.naturalHeight;
      const cw = iar > ar ? im.naturalHeight * ar : im.naturalWidth, ch = iar > ar ? im.naturalHeight : im.naturalWidth / ar;
      const cx = (im.naturalWidth - cw) / 2, cy = (im.naturalHeight - ch) / 2;
      const bl = 16 * Math.pow(1 - e, 1.5);
      if (bl > 1.5) {
        const [Q, qg] = this.canvas("small", QW, QH);
        qg.filter = "blur(" + (bl / 4).toFixed(2) + "px)";
        qg.drawImage(im, cx, cy, cw, ch, 0, 0, QW, QH);
        qg.filter = "none";
        lg.drawImage(Q, 0, 0, QW, QH, 0, 0, W, H);
      } else lg.drawImage(im, cx, cy, cw, ch, 0, 0, W, H);
    }
    const [B, bg] = this.canvas("blobs", QW, QH);
    bg.fillStyle = "#000";
    const Rr = Math.max(QW, QH) * 0.55;
    for (let k = 0; k < 16; k++) {
      const r = Rr * e * (0.45 + rnd(k * 3) * 0.9) * Math.min(1, e * 1.6 + rnd(k * 3 + 1) * 0.2);
      if (r < 0.25) continue;
      bg.beginPath(); bg.arc(rnd(k * 3 + 1) * QW, rnd(k * 3 + 2) * QH, r, 0, Math.PI * 2); bg.fill();
    }
    const [M, mg] = this.canvas("mask", QW, QH);
    mg.filter = "url(#m-goo-img)";
    mg.drawImage(B, 0, 0, QW, QH, 0, 0, QW, QH);
    mg.filter = "none";
    if (e > 0.85) { mg.globalAlpha = (e - 0.85) / 0.15; mg.fillStyle = "#000"; mg.fillRect(0, 0, QW, QH); mg.globalAlpha = 1; }
    lg.globalCompositeOperation = "destination-in";
    lg.drawImage(M, 0, 0, QW, QH, 0, 0, W, H);
    lg.globalCompositeOperation = "source-over";
    ctx.drawImage(L, 0, 0, W, H, 0, 0, W, H);
  }
  // ---- flare: the bottom of the screen bows out (same maths as web, zone halved for the phone), mirrored at the top
  // once you scroll ----
  flareMap() {
    if (!this.r.flareImg) return;
    const a = 0.28, z = 0.225, VW = this.W || 390, MW = 195, MH = 422, c = document.createElement("canvas");
    c.width = MW; c.height = MH;
    const g = c.getContext("2d"), d = g.createImageData(MW, MH);
    for (let j = 0; j < MH; j++) {
      const k = mClamp(((j + 0.5) / MH - (1 - z)) / z), s = 1 + a * k * k;
      for (let i = 0; i < MW; i++) {
        const u = (i + 0.5) / MW, dx = (u - 0.5) * (1 / s - 1) * VW, o = (j * MW + i) * 4;
        d.data[o] = Math.max(0, Math.min(255, Math.round(128 + dx / 2))); d.data[o + 1] = 128; d.data[o + 2] = 128; d.data[o + 3] = 255;
      }
    }
    g.putImageData(d, 0, 0);
    this.r.flareImg.setAttribute("href", c.toDataURL());
    const c2 = document.createElement("canvas"); c2.width = MW; c2.height = MH;
    const g2 = c2.getContext("2d"); g2.translate(0, MH); g2.scale(1, -1); g2.drawImage(c, 0, 0);
    if (this.r.flareTopImg) this.r.flareTopImg.setAttribute("href", c2.toDataURL());
  }
  measure() {
    const R = this.r, sc = R.scroller;
    if (!sc || !R.work) return;
    const box = sc.getBoundingClientRect();
    const row = R.work.querySelector('article[data-id="elevenlabs"]');
    const strip = row && row.querySelector("[data-strip]");
    if (!strip) return;
    this.elRow = row;
    this.elTop = strip.getBoundingClientRect().top - box.top + sc.scrollTop;
    this.elH = strip.offsetHeight;
    this.stageTop = R.stage.offsetTop; this.stageH = R.stage.offsetHeight;
    this.lastY = -1;
  }
  reelTick() {
    const R = this.r;
    if (!this.reeling || this.still || !R.card) return;
    const now = performance.now();
    if (now - this.lastTick > 650) {
      const imgs = R.card.querySelectorAll("[data-reel]");
      imgs[this.shown].style.opacity = "0";
      this.shown = (this.shown + 1) % imgs.length;
      imgs[this.shown].style.opacity = "1";
      const a = this.aspect[this.shown], W = 250, H = 180;
      const w = a >= W / H ? W : H * a, h = a >= W / H ? W / a : H;
      R.card.style.width = w.toFixed(0) + "px"; R.card.style.height = h.toFixed(0) + "px";
      this.lastTick = now;
    }
    if (R.noise) R.noise.style.backgroundPosition = Math.floor(Math.random() * 240) + "px " + Math.floor(Math.random() * 240) + "px";
  }
  // Pixel edge (Footer D): dark above a ragged, moving edge of square cells, paper holes near it, loose dark pixels below
  pxEdgeDraw(g, W, H, base, clock, o, st) {
    const cell = o.cell;
    if (!st.tex) {
      const tx = document.createElement("canvas"); tx.width = 720; tx.height = 450;
      const tg = tx.getContext("2d"), im = tg.createImageData(720, 450);
      for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 22; im.data[i] = 14 + n; im.data[i + 1] = 17 + n; im.data[i + 2] = 20 + n; im.data[i + 3] = 255; }
      tg.putImageData(im, 0, 0); st.tex = tx;
    }
    const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    if (st.cell !== cell || st.cols !== cols) { st.cell = cell; st.cols = cols; st.phase = Array.from({ length: cols }, () => Math.random() * 1000); }
    const hash = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
    const t = clock * o.speed, tick = clock * o.flicker, wave = o.wave * 10 / cell;
    g.clearRect(0, 0, W, H);
    const edge = new Array(cols);
    for (let c = 0; c < cols; c++) {
      const cx = c * cell / 10;
      edge[c] = base / cell + wave * (1.6 * Math.sin(cx * 0.045 + t * 0.6) + 1.1 * Math.sin(cx * 0.13 - t * 0.9 + 1.7)) + (hash(c, Math.floor(t * 1.5 + st.phase[c]), 3) - 0.5) * 1.4 * o.jag;
    }
    g.save(); g.beginPath();
    for (let c = 0; c < cols; c++) { const h = Math.max(0, Math.floor(edge[c] - 3)) * cell; if (h > 0) g.rect(c * cell, 0, cell, h); }
    g.clip();
    for (let ty = 0; ty < H; ty += 450) for (let tx = 0; tx < W; tx += 720) g.drawImage(st.tex, tx, ty);
    g.restore();
    for (let c = 0; c < cols; c++) {
      const e = edge[c], r0 = Math.max(0, Math.floor(e - 3)), r1 = Math.min(rows - 1, Math.floor(e + 1 + 8 * o.depth));
      for (let r = r0; r <= r1; r++) {
        const d = r - e, x = c * cell, y = r * cell;
        const k = Math.floor(tick + hash(c, r, 1) * 6), h1 = hash(c, r, k);
        if (d < 0) {
          if (h1 < 0.3 * o.holes * (1 + d / 3)) { g.fillStyle = o.paper; g.fillRect(x, y, cell, cell); }
          else g.drawImage(st.tex, (c * cell) % 700, (r * cell) % 430, cell, cell, x, y, cell, cell);
        } else {
          const p = (d < 1 ? 0.5 : 0.36 * Math.exp(-(d - 1) / (2.2 * o.depth))) * o.scatter;
          if (h1 < p) { g.fillStyle = d < 2 ? "#0E1114" : "rgba(14,17,20,0.85)"; g.fillRect(x, y, cell, cell); }
        }
      }
    }
  }
  // You're in -> footer: the dark recedes upward as the live pixel edge and rests as a band (same as web)
  pxRun() {
    if (this.pxRaf) return;
    const loop = (now) => {
      const cv = this.r.pxCv, W = this.W, H = this.H;
      if (this.pxT === undefined || this.pxT <= 0 || !cv) { this.pxRaf = 0; this.pxDrawn = false; if (cv && this.pxG) this.pxG.clearRect(0, 0, W, H); return; }
      this.pxRaf = requestAnimationFrame(loop);
      if (now - (this.pxLast || 0) < 30) return;
      this.pxDraw(now);
    };
    this.pxRaf = requestAnimationFrame(loop);
  }
  pxDraw(now) {
    {
      const cv = this.r.pxCv, W = this.W, H = this.H;
      if (!cv) return;
      this.pxLast = now;
      if (!this.pxG) { const d = Math.min(2, window.devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; this.pxG = cv.getContext("2d"); this.pxG.setTransform(d, 0, 0, d, 0, 0); this.pxSt = {}; }
      const k = this.pxT, e = 0.7 * k + 0.3 * k * k * (3 - 2 * k); // about the speed of the scroll (Jofo, Dec 18)
      this.pxEdgeDraw(this.pxG, W, H, H + 60 + (80 - H - 60) * e, now / 1000, { cell: 8, speed: 0.6, wave: 0.7, jag: 0.55, flicker: 1.4, holes: 0.5, scatter: 0.4, depth: 0.5, paper: "#D9D9D2" }, this.pxSt);
      this.pxDrawn = true;
    }
  }
  frame() {
    this.raf = 0;
    const R = this.r, sc = R.scroller;
    if (!sc) return;
    const y = sc.scrollTop, vh = sc.clientHeight;
    if (y === this.lastY) return;
    this.lastY = y;
    // header: away on scroll down, back on scroll up
    if (R.hdr) {
      if (y < 56) { R.hdr.style.transform = "none"; this.hy = y; }
      else if (Math.abs(y - this.hy) >= 6) { R.hdr.style.transform = y > this.hy && !this.state.menuOpen ? "translateY(-100%)" : "none"; this.hy = y; }
    }
    // top edge flare + blur ramp in over the first 160px
    const tt = mClamp(y / 160), S = 510 * tt, off = (S * (128 / 255 - 0.5)).toFixed(3);
    if (R.flareTopDisp) R.flareTopDisp.setAttribute("scale", S.toFixed(1));
    if (R.flareTopOff) { R.flareTopOff.setAttribute("dx", off); R.flareTopOff.setAttribute("dy", off); }
    // rows reveal when 40% of their strip is on screen
    if (R.work) R.work.querySelectorAll("article[data-id]").forEach((row) => {
      const id = row.dataset.id;
      if (this.revealed[id] || !this.revealed.anchorage) return;
      const st = row.querySelector("[data-strip]"), b = sc.getBoundingClientRect(), r = st.getBoundingClientRect();
      const seen = Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top));
      if (r.height && seen / r.height >= 0.4) this.reveal(id);
    });
    if (this.elTop === undefined) this.measure();
    if (this.elTop === undefined) return;
    // paper to dark, no cut: starts when the ElevenLabs strip reaches the middle of the screen, done as it leaves the top
    const a = this.elTop - vh * 0.5, b = this.elTop + this.elH - vh * 0.1, span = b - a;
    const d = mInOut(mSeg(y, a, b));
    R.root.style.backgroundColor = mMix(PAPER, DARK, d);
    R.grain.style.opacity = (0.7 * (1 - d)).toFixed(3);
    if (this.elRow) this.elRow.style.opacity = (1 - mSeg(y, a + span * 0.25, b)).toFixed(3);
    // the scene: starts once the page is mostly dark, runs to the end of its stage
    const s0 = a + span * 0.6, s1 = this.stageTop + this.stageH - vh;
    const q = mSeg(y, s0, s1);
    R.stage.style.pointerEvents = q >= 0.66 ? "auto" : "none";
    const close = mExpo(mSeg(q, 0.02, 0.32)), open = mExpo(mSeg(q, 0.05, 0.26));
    // You're in drops into place 5vh from the top; CALLOUSED HANDS keeps moving up to the middle, over the card
    R.top.style.transform = "translateY(" + (-80 * (1 - close)).toFixed(1) + "px)";
    const m = mSeg(q, 0.03, 0.66), rise = 1 - Math.pow(1 - m, 2), from = vh * 0.45;
    R.bottom.style.transform = "translateY(" + (from - (from + 18) * rise).toFixed(1) + "px)";
    R.top.style.opacity = R.bottom.style.opacity = mClamp(close * 1.4).toFixed(3);
    R.card.style.clipPath = "inset(" + (50 * (1 - open)).toFixed(2) + "%)";
    this.reeling = open > 0.02 && q < 1;
    // the shine runs through the words twice with the scroll
    const sh = mSeg(q, 0.2, 0.66) * 2 % 1, on = q > 0.2 && q < 0.66;
    [R.shineT, R.shineB].forEach((el) => { if (!el) return; const w = el.offsetWidth || 200; el.style.backgroundSize = on ? (w * 0.6).toFixed(0) + "px 100%" : "0 100%"; el.style.backgroundPosition = (-w * 0.6 + sh * w * 1.6).toFixed(0) + "px 0"; });
    const pa = mSeg(q, 0.36, 0.54);
    R.para.style.opacity = pa.toFixed(3);
    R.para.style.transform = "translateY(" + ((1 - pa) * 120).toFixed(1) + "px)";
    R.sceneBg.style.opacity = q >= 0.6 ? "1" : "0";
    R.foot.style.visibility = q >= 0.7 ? "" : "hidden"; // only once the pixel field is up, never through the fading scene
    // (Jofo, Dec 18: the footer "flashed" in) the scene fades out first, then the edge climbs with the scroll
    const pt = mSeg(q, 0.7, 1); this.pxT = pt;
    const fo = mSeg(q, 0.64, 0.7);
    R.scene.style.opacity = String(1 - fo); R.scene.style.transform = fo > 0 ? "translateY(" + (-70 * fo).toFixed(1) + "px)" : ""; R.scene.style.visibility = fo >= 1 ? "hidden" : "";
    // the field draws its first frame before the dark goes, so the footer never flashes through (Jofo, Dec 18)
    if (pt > 0 && !this.pxDrawn) this.pxDraw(performance.now());
    R.sceneBg.style.visibility = pt > 0 ? "hidden" : "";
    if (pt > 0) this.pxRun();
    // header turns light on the dark, back to ink once the footer is in; flare + blur off while the scene holds the screen
    const dark = d > 0.5 && q < 0.84;
    if (R.hdr) R.hdr.style.color = dark ? "rgb(" + LIGHT.join(",") + ")" : "rgb(" + INK.join(",") + ")";
    const calm = q > 0.02;
    R.flareLayer.style.filter = calm || this.still ? "none" : "url(#m-flare)";
    R.botStrip.style.opacity = calm ? "0" : "1";
    R.topStrip.style.opacity = calm ? "0" : tt.toFixed(3);
  }
  scrollTo(y) { const sc = this.r.scroller; if (sc) sc.scrollTo({ top: y, behavior: this.still ? "auto" : "smooth" }); }
  render() {
    const open = this.state.menuOpen;
    const bk = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
    const toggle = () => { this.setState({ menuOpen: !open }); if (this.r.hdr) this.r.hdr.style.transform = "none"; };
    const close = () => this.setState({ menuOpen: false });
    const goo = (i) => (
      <filter key={i} id={"m-goo-" + i} x="-10%" y="-30%" width="120%" height="160%">
        <feGaussianBlur ref={(el) => { if (el) this.blurs[i] = el; }} in="SourceGraphic" stdDeviation="14" result="b" />
        <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
      </filter>
    );
    const line = (i, children) => (
      <span style={{ display: "block", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em" }}>
        <span ref={(el) => { if (el) this.lines[i] = el; }} style={{ display: "inline-block", whiteSpace: "nowrap", transform: "translateY(110%)", willChange: "transform", filter: `url(#m-goo-${i})` }}>{children}</span>
      </span>
    );
    const W = (t) => t.split(" ").map((w, i, a) => <React.Fragment key={i}><span data-w="1" style={{ display: "inline-block" }}>{w}</span>{i < a.length - 1 ? " " : ""}</React.Fragment>);
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        <div ref={this.ref("root")} data-m-root="1" style={{ position: "fixed", inset: 0, overflow: "hidden", background: "#D9D9D2", color: "#1D344A", fontFamily: "'Public Sans', system-ui, sans-serif" }}>
          <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
            {[0, 1, 2].map(goo)}
            <filter id="m-goo-img" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b" /><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" /></filter>
            <filter id="m-flare" x="0" y="0" width="100%" height="100%" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feImage ref={this.ref("flareImg")} x="0" y="0" width="390" height="844" preserveAspectRatio="none" result="m" />
              <feDisplacementMap in="SourceGraphic" in2="m" scale="510" xChannelSelector="R" yChannelSelector="B" result="d" />
              <feOffset in="d" dx="1" dy="1" result="o" />
              <feImage ref={this.ref("flareTopImg")} x="0" y="0" width="390" height="844" preserveAspectRatio="none" result="mt" />
              <feDisplacementMap ref={this.ref("flareTopDisp")} in="o" in2="mt" scale="0" xChannelSelector="R" yChannelSelector="B" result="dt" />
              <feOffset ref={this.ref("flareTopOff")} in="dt" dx="0" dy="0" />
            </filter>
          </svg>

          <div ref={this.ref("grain")} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.7, mixBlendMode: "multiply", backgroundImage: GRAIN }} />

          <div ref={this.ref("flareLayer")} style={{ position: "absolute", inset: 0, filter: "url(#m-flare)" }}>
            <div className="m-scroll" ref={this.ref("scroller")} onScroll={this.onScroll} style={{ position: "absolute", inset: 0, overflowY: "auto", overscrollBehavior: "none" }}>
              <div aria-hidden="true" style={{ height: 56 }} />
              <main>
                <section aria-labelledby="m-title" style={{ padding: "calc(var(--mh, 844px) * 0.4) 20px 0" }}>
                  <h1 id="m-title" ref={this.ref("title")} aria-label="Shipping outcomes from thoughtfully crafted products and systems" style={{ margin: 0, fontWeight: 400, fontSize: 36, lineHeight: 0.98, letterSpacing: "-0.035em" }}>
                    {line(0, "Shipping outcomes")}
                    {line(1, <>from <em style={{ fontFamily: GELICA, fontWeight: 200 }}>thoughtfully crafted</em></>)}
                    {line(2, "products and systems")}
                  </h1>
                  <div ref={this.ref("info")} style={{ display: "flex", gap: 28, marginTop: 32, fontSize: 13, lineHeight: "20px", opacity: 0 }}>
                    <div style={{ flex: "none" }}>
                      <p style={{ margin: 0, color: "rgba(29,52,74,0.55)" }}>{W("Currently")}</p>
                      <p style={{ margin: "4px 0 0", display: "flex", alignItems: "center", gap: 4 }}>
                        <span data-w="1" aria-hidden="true" style={{ display: "inline-grid", placeItems: "center", width: 16, height: 16, borderRadius: 3, background: "#1D344A", color: "#E9E9E4", fontSize: 10 }}>◆</span>
                        <span data-w="1" style={{ display: "inline-block" }}>Anchorage</span>{" "}
                        <span style={{ color: "rgba(29,52,74,0.55)" }}>{W("in NYC")}</span>
                      </p>
                    </div>
                    <div>
                      <p style={{ margin: 0, color: "rgba(29,52,74,0.55)" }}>{W("Design Lead")}</p>
                      <p style={{ margin: "4px 0 0" }}>{W("for payments, settlements, B2B payouts and agentic banking.")}</p>
                    </div>
                  </div>
                  <div ref={this.ref("logoWall")} role="list" aria-label="Companies I’ve worked with" style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", opacity: 0 }} />
                </section>

                <section id="m-work" ref={this.ref("work")} aria-label="Work" style={{ padding: "40px 0 120px", display: "flex", flexDirection: "column", gap: 72 }}>
                  {PROJECTS.map((p) => {
                    const Tile = p.link ? "a" : "div";
                    return (
                      <article key={p.id} data-id={p.id} aria-label={p.company} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        <div className="m-strip" data-strip="1" tabIndex={0} aria-label={p.company + " media, swipe sideways"} style={{ display: "flex", gap: 8, overflowX: "auto", scrollSnapType: "x mandatory", padding: "0 20px", scrollPadding: "0 20px" }}>
                          {p.media.map((m, j) => (
                            <Tile key={j} href={p.link || undefined} tabIndex={p.link ? -1 : undefined} data-tile="1" data-src={m.poster || m.img} style={{ flex: "none", position: "relative", display: "block", width: p.fullFirst ? `calc((100vw - 40px) * ${m.ar / p.media[0].ar})` : Math.round(TILE_H * m.ar), height: p.fullFirst ? `calc((100vw - 40px) / ${p.media[0].ar})` : TILE_H, scrollSnapAlign: "start", background: "#BDBDB4", overflow: "hidden" }}>
                              {m.video
                                ? <video data-media="1" src={m.video} poster={m.poster} aria-label={m.alt} ref={playMuted} muted loop autoPlay playsInline preload="auto" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", opacity: 0, transform: m.zoom ? `scale(${m.zoom})` : undefined, transformOrigin: "50% 100%" }} />
                                // eslint-disable-next-line @next/next/no-img-element
                                : <img data-media="1" src={m.img} alt={m.alt} draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", opacity: 0 }} />}
                              <canvas data-rv="1" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", transform: m.zoom ? `scale(${m.zoom})` : undefined, transformOrigin: "50% 100%" }} />
                            </Tile>
                          ))}
                        </div>
                        <div data-cap="1" style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 4, opacity: 0, filter: "blur(9px)", transform: "translateY(12px)", transition: "opacity 0.6s ease-out 0.08s, filter 0.6s ease-out 0.08s, transform 0.6s ease-out 0.08s" }}>
                          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.4 }}>
                            {p.link
                              ? <a href={p.link} style={{ color: "#1D344A", textDecoration: "none" }}><strong style={{ fontWeight: 600 }}>{p.company}</strong></a>
                              : <strong style={{ fontWeight: 600 }}>{p.company}</strong>}
                            <span style={{ fontWeight: 300 }}> | {p.highlight}</span>
                          </p>
                          {p.link
                            ? <a href={p.link} style={{ margin: "2px 0 0", width: "fit-content", fontSize: 12, color: "#C2410C", textDecoration: "none" }}>View case study →</a>
                            : <p style={{ margin: "2px 0 0", width: "fit-content", padding: "3px 7px", fontSize: 11, color: "#C2410C", background: "rgba(248,101,27,0.10)" }}>Full case study coming soon</p>}
                          <p style={{ margin: 0, fontSize: 12, fontWeight: 300, color: "rgba(29,52,74,0.6)" }}>{p.date}</p>
                        </div>
                      </article>
                    );
                  })}
                </section>
              </main>

              <section ref={this.ref("stage")} aria-label="You’re in calloused hands" style={{ height: 3400, marginTop: "calc(var(--mh, 844px) * -1)", position: "relative", zIndex: 2, pointerEvents: "none" }}>
                <div style={{ position: "sticky", top: 0, height: "var(--mh, 844px)", overflow: "hidden" }}>
                  <footer ref={this.ref("foot")} className="v5-foot" style={{ position: "absolute", inset: 0, visibility: "hidden", pointerEvents: "auto", background: "#D9D9D2", color: "#F8651B", overflow: "hidden" }}>
                    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.7, mixBlendMode: "multiply", backgroundImage: GRAIN }} />
                    <div className="v5-foot-in">
                      <div className="v5-foot-row">
                        <p className="v5-foot-line">Time to <em style={{ fontFamily: GELICA, fontWeight: 200 }}>ship</em> together</p>
                        <nav aria-label="Footer" className="v5-foot-nav">
                          <a href="/" onClick={(e) => { e.preventDefault(); this.scrollTo(0); }} style={{ color: "#F8651B", textDecoration: "none" }}>Intro</a>
                          <a href="/about" style={{ color: "#F8651B", textDecoration: "none" }}>About</a>
                          <a href="https://www.linkedin.com/in/domingojose/" target="_blank" rel="noopener noreferrer" style={{ color: "#F8651B", textDecoration: "none" }}>Linkedin</a>
                          <a href="mailto:domingodisenyo@gmail.com?subject=Resume" style={{ color: "#F8651B", textDecoration: "none" }}>Resume</a>
                        </nav>
                      </div>
                      <div aria-label="Human, not slop" className="v5-foot-big"><span style={{ fontWeight: 800 }}>HUMAN</span><span style={{ fontFamily: GELICA, fontStyle: "italic", fontWeight: 200 }}>SLOP</span></div>
                      <FooterCredit />
                    </div>
                  </footer>
                  <canvas ref={this.ref("pxCv")} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
                  <div ref={this.ref("scene")} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
                    <div ref={this.ref("sceneBg")} aria-hidden="true" style={{ position: "absolute", inset: 0, background: "#0E1114", opacity: 0 }} />
                    <h2 aria-label="You’re in calloused hands" style={{ position: "absolute", inset: 0, margin: 0, fontWeight: 400, color: "#D3D2CA" }}>
                      <span ref={this.ref("top")} aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: "5%", textAlign: "center", fontSize: 40, lineHeight: 1, letterSpacing: "-0.02em", opacity: 0 }}>
                        <span style={{ position: "relative", display: "inline-block" }}>You’re in<span ref={this.ref("shineT")} style={SHINE}>You’re in</span></span>
                      </span>
                      <span ref={this.ref("card")} aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", width: 230, height: 170, overflow: "hidden", background: "#1B2026", clipPath: "inset(50%)", transition: "width 240ms cubic-bezier(.22,1,.36,1), height 240ms cubic-bezier(.22,1,.36,1)" }}>
                        {WORK_REEL.map((src, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={src} src={src} alt="" data-reel="1" loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: i === 0 ? 1 : 0 }} />
                        ))}
                        <span ref={this.ref("noise")} style={{ position: "absolute", inset: 0, opacity: 0.55, mixBlendMode: "overlay", backgroundImage: NOISE }} />
                      </span>
                      <span ref={this.ref("bottom")} aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: "50%", zIndex: 2, textAlign: "center", whiteSpace: "nowrap", fontFamily: GELICA, fontStyle: "italic", fontWeight: 300, fontSize: 36, lineHeight: 1, letterSpacing: "-0.01em", textTransform: "uppercase", opacity: 0 }}>
                        <span style={{ position: "relative", display: "inline-block" }}>CALLOUSED HANDS<span ref={this.ref("shineB")} style={SHINE}>CALLOUSED HANDS</span></span>
                      </span>
                    </h2>
                    <p ref={this.ref("para")} style={{ position: "absolute", left: 28, right: 28, bottom: "5%", margin: 0, textAlign: "center", fontSize: 16, lineHeight: 1.55, fontWeight: 300, color: "rgba(233,233,228,0.72)", opacity: 0 }}>Ten years in, I still do the work with my own hands. The tools keep changing. The care doesn’t.</p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div ref={this.ref("botStrip")} aria-hidden="true" style={{ position: "absolute", left: -60, right: -60, bottom: -60, paddingBottom: 60, boxSizing: "content-box", height: 56, pointerEvents: "none", zIndex: 1 }}>{blurStrip("to bottom")}</div>
          <div ref={this.ref("topStrip")} aria-hidden="true" style={{ position: "absolute", left: -60, right: -60, top: -60, paddingTop: 60, boxSizing: "content-box", height: 56, pointerEvents: "none", zIndex: 1, opacity: 0 }}>{blurStrip("to top")}</div>

          {open && (
            <nav aria-label="Site" style={{ position: "absolute", inset: 0, zIndex: 4, background: "#D9D9D2", padding: "112px 20px 28px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 8, color: "#1D344A" }}>
              <a href="/" onClick={(e) => { e.preventDefault(); close(); this.scrollTo(0); }} style={{ color: "#1D344A", textDecoration: "none", fontSize: 40, letterSpacing: "-0.03em" }}>Intro</a>
              <a href="#m-work" onClick={(e) => { e.preventDefault(); close(); const w = this.r.work; this.scrollTo(w ? w.offsetTop - 56 : 0); }} style={{ color: "#1D344A", textDecoration: "none", fontSize: 40, letterSpacing: "-0.03em" }}>Work</a>
              <a href="/design/chipp" style={{ color: "#1D344A", textDecoration: "none", fontSize: 22, letterSpacing: "-0.02em", paddingLeft: 4 }}>Chipp.ai</a>
              <a href="/about" style={{ color: "#1D344A", textDecoration: "none", fontSize: 40, letterSpacing: "-0.03em", fontFamily: GELICA, fontStyle: "italic", fontWeight: 300 }}>About</a>
              <p style={{ margin: "auto 0 0", fontSize: 13, color: "rgba(29,52,74,0.6)" }}>BK, NY · {bk}</p>
            </nav>
          )}

          <header ref={this.ref("hdr")} style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 5, height: 56, padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", color: "#1D344A", opacity: 0, transition: "transform 0.3s linear, color 0.3s linear" }}>
            <a href="/" aria-label="Jofo Domingo, home" style={{ display: "inline-flex", gap: 3, textDecoration: "none" }}>
              <span style={{ width: 12, height: 12, background: "#F8651B", borderRadius: 2 }} /><span style={{ width: 12, height: 12, background: "#F8651B", borderRadius: 2 }} />
            </a>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <a href="https://calendar.app.google/NuNooSQ9YXjBcWNTA" style={{ color: "inherit", textDecoration: "none", fontWeight: 600, fontSize: 12, letterSpacing: "0.04em" }}>[LET’S CHAT →]</a>
              <button type="button" onClick={toggle} aria-expanded={open} aria-label="Menu" style={{ all: "unset", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, marginRight: -12 }}>
                <svg width="20" height="12" viewBox="0 0 20 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">{open ? <path d="M3 0l14 12M3 12l14-12" /> : <path d="M0 1h20M0 11h20" />}</svg>
              </button>
            </div>
          </header>
        </div>
      </>
    );
  }
}
