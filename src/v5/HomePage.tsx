// @ts-nocheck
"use client";
// Generated from the jofo.design canvas artboard port-Home-Prototype.dc.html by tools/canvas-port/dc2tsx.py.
// The template and logic are kept as the canvas had them, so the canvas and the site stay in step.
import React from "react";
import { viewportBridge } from "./viewport";

const CSS = "\n\nbody{margin:0;background:#D9D9D2}\na{color:#1D344A}a:hover{color:#F8651B}\n.hp-scroll{scrollbar-width:none}.hp-scroll::-webkit-scrollbar{display:none}\n.hp-row{scrollbar-width:none}.hp-row::-webkit-scrollbar{display:none}\n.hp-top:hover{color:#FFFFFF!important}\n.hp-strip{scrollbar-width:none}.hp-strip::-webkit-scrollbar{display:none}\n.hp-strip:focus-visible{outline:2px solid #F8651B;outline-offset:2px}\n.hp-card img{transition:transform 0.6s linear}\n.hp-card:hover img{transform:scale(1.03)}\n@keyframes hp-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}\n";


class Logic extends React.Component<any, any> {
  constructor(props) {
    super(props);
    this.firstId = 'anchorage';
    this.revealAt = {};
    // phase 0: hidden, 1: headline goo-morphing in, 2: everything else in
    this.state = { phase: 0, goo: true, settled: 0, gl: true, filter: 'All', revealed: {}, done: {}, secShown: false, vw: 1440, tick: 0, dragging: '', active: 'intro', hover: false, p: 0, mask: 'none' };
    this.noise = null;
    this.boost = 0;
  }
  componentDidMount() { this.start(); if (!this.clock) this.clock = setInterval(() => this.setState({ tick: Date.now() }), 15000); }
  // Brooklyn time for the header
  bkTime() { if (!this.state.mounted) return ''; try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(new Date()); } catch (e) { return ''; } }
  start() { if (this.started) return; this.started = true; setTimeout(() => this.intro(), 0); }
  componentWillUnmount() { this.logoStop(); clearInterval(this.clock); cancelAnimationFrame(this.glRaf); if (this.io) this.io.disconnect(); cancelAnimationFrame(this.gooRaf); cancelAnimationFrame(this.maskRaf); clearTimeout(this.t1); }
  intro() {
    cancelAnimationFrame(this.gooRaf); clearTimeout(this.t1); clearTimeout(this.t2); clearTimeout(this.t3);
    this.blurs = this.blurs || [];
    this.lines = this.lines || [];
    (this.anims || []).forEach((an) => an.cancel());
    this.anims = [];
    this.firstId = 'anchorage';
    this.revealAt = {};
    this.state.revealed = {};
    this.state.done = {};
    this.hideSecondary();
    this.setState({ phase: 0, goo: true, settled: 0 });
    const g = this.num('gooAmount', 14);
    for (let i = 0; i < 3; i++) if (this.blurs[i]) this.blurs[i].setAttribute('stdDeviation', String(g));
    this.t1 = setTimeout(() => {
      this.setState({ phase: 1 });
      // Per line: mask reveal (translateY 110% -> 0) and goo morph (blur g -> 0) run together, staggered
      const dur = this.ms('lineDuration', 0.4), gap = this.ms('lineStagger', 0.2);
      const restAt = 2 * gap + dur + this.num('restDelay', -0.2) * 1000;
      this.lines.forEach((el, i) => {
        if (!el || !el.animate) return;
        this.anims.push(el.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
          { duration: dur, delay: i * gap, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }));
      });
      this.t2 = setTimeout(() => {
        this.setState({ phase: 2 });
        this.playSecondary();
        // first case study waits for the nav and hero text to finish coming in
        this.t3 = setTimeout(() => this.startReveal([this.firstId]), this.ms('restDuration', 0.5) + this.ms('firstRevealDelay', 0));
      }, Math.max(0, restAt));
      const t0 = performance.now();
      const step = (now) => {
        const t = now - t0;
        let settled = 0;
        for (let i = 0; i < 3; i++) {
          const k = Math.max(0, Math.min(1, (t - i * gap) / dur));
          if (this.blurs[i]) this.blurs[i].setAttribute('stdDeviation', String(g * (1 - k)));
          if (k >= 1) settled = i + 1;
        }
        if (settled !== this.state.settled) this.setState({ settled });
        if (settled < 3) this.gooRaf = requestAnimationFrame(step);
        else this.setState({ goo: false });
      };
      this.gooRaf = requestAnimationFrame(step);
    }, 250);
  }
  // ---- Flare on scroll: grid -> offscreen 2D canvas -> WebGL texture -> fragment shader ----
  initGL() {
    if (this.glTried || !this.glCanvas) return;
    this.glTried = true;
    try {
      const gl = this.glCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) return;
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }'));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, [
        'precision mediump float;',
        'uniform sampler2D tex; uniform float amount; uniform float zone; varying vec2 uv;',
        'void main(){',
        '  float k = clamp((uv.y - (1.0 - zone)) / zone, 0.0, 1.0);',
        '  float s = 1.0 + amount * k * k;',
        '  gl_FragColor = texture2D(tex, vec2(0.5 + (uv.x - 0.5) / s, uv.y));',
        '}'].join('\n')));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      this.glx = { gl, uAmount: gl.getUniformLocation(prog, 'amount'), uZone: gl.getUniformLocation(prog, 'zone') };
      this.off = document.createElement('canvas');
      this.off.width = 1440; this.off.height = 900;
      this.boost = this.boost || 0;
      this.setState({ gl: true });
      this.glKick(600);
    } catch (e) {
      this.glx = null;
      this.setState({ gl: false });
    }
  }
  // keep frames coming while scrolling, while the speed boost settles, or for `ms` more
  glKick(ms) {
    this.glUntil = Math.max(this.glUntil || 0, performance.now() + (ms || 0));
    if (this.glRaf) return;
    const loop = () => {
      this.glRaf = 0;
      const sc = this.scroller;
      const y = sc ? sc.scrollTop : 0;
      const v = this.glLastY === undefined ? 0 : y - this.glLastY;
      this.glLastY = y;
      const target = Math.min(0.35, Math.abs(v) * this.num('flareVelocity', 0.008));
      this.boost += (target - this.boost) * 0.15;
      this.flareUpdate();
      this.glDraw();
      if (this.videoOn || performance.now() < this.glUntil) this.glRaf = requestAnimationFrame(loop);
    };
    this.glRaf = requestAnimationFrame(loop);
  }
  // A video tile reveals from its poster (a still): drawing live video frames into the canvases was the main cost (Dec 13)
  tileCache(src, crop, W, H) {
    const key = (src.currentSrc || src.src) + '|' + W + 'x' + H;
    const m = this.tiles || (this.tiles = {});
    if (!m[key]) { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(src, crop[0], crop[1], crop[2], crop[3], 0, 0, W, H); m[key] = c; }
    return m[key];
  }
  posterOf(url) { const m = this.posters || (this.posters = {}); if (!m[url]) { m[url] = new Image(); m[url].src = url; } return m[url]; }
  // Reveal: each tile draws its own pixel/goo reveal into a canvas inside the tile, so it scrolls with the page
  // (no full-screen redraw, nothing to fall a frame behind). When a row has fully landed, the real img/video take over.
  glDraw() {
    const work = this.work;
    if (!work) return;
    const fit = (iw, ih, w, h) => { const r = Math.max(w / iw, h / ih); return [(iw - w / r) / 2, (ih - h / r) / 2, w / r, h / r]; };
    let revealing = false;
    const finished = [];
    const now = performance.now();
    for (const row of work.querySelectorAll('article[data-id]')) {
      const pid = row.dataset.id;
      const start = this.revealAt && this.revealAt[pid];
      if ((this.state.done || {})[pid]) continue;
      const mix = this.num('revealMix', 1);
      let idx = 0, all = start !== undefined;
      for (const media of row.querySelectorAll('[data-media]')) {
        const i = idx++;
        const cv = media.querySelector('canvas[data-rv]');
        if (!cv) continue;
        const cw = media.clientWidth, ch = media.clientHeight;
        if (!cw || !ch) continue;
        let t = 0;
        if (start !== undefined) t = Math.max(0, Math.min(1, (now - start - i * this.ms('revealStagger', 0.15)) / Math.max(1, this.ms('revealDuration', 1.4))));
        if (t < 1) { all = false; if (start !== undefined) revealing = true; }
        const e = 1 - Math.pow(1 - t, 4);
        // Perf (Dec 13): while the goo reveal is still soft (e < 0.75) the tile's canvas is a quarter-size bitmap that the
        // browser stretches, so each frame touches 1/16 of the pixels; it goes full size for the sharp end. A tile that
        // hasn't started is cleared once, not every frame.
        const px = mix >= 0.5 && e < 0.75 ? 0.25 : 1;
        const w = Math.max(1, Math.round(cw * px)), h = Math.max(1, Math.round(ch * px));
        if (e <= 0) { if (cv.dataset.blank !== '1') { cv.width = w; cv.height = h; cv.dataset.blank = '1'; } continue; }
        cv.dataset.blank = '';
        if (cv.width !== w) cv.width = w;
        if (cv.height !== h) cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        const vid = media.querySelector('video'), img = media.querySelector('img');
        let src = null, crop = null;
        const pim = vid && vid.poster ? this.posterOf(vid.poster) : null;
        if (pim && pim.complete && pim.naturalWidth) { src = pim; crop = fit(pim.naturalWidth, pim.naturalHeight, w, h); }
        else if (vid && vid.style.display !== 'none' && vid.readyState >= 2 && vid.videoWidth) { src = vid; crop = fit(vid.videoWidth, vid.videoHeight, w, h); }
        else if (img && img.style.display !== 'none' && img.complete && img.naturalWidth) { src = img; crop = fit(img.naturalWidth, img.naturalHeight, w, h); }
        if (e >= 1) {
          ctx.fillStyle = '#BDBDB4';
          ctx.fillRect(0, 0, w, h);
          if (src && src.tagName !== 'VIDEO') ctx.drawImage(this.tileCache(src, crop, Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h))), 0, 0, w, h);
          else if (src) ctx.drawImage(src, crop[0], crop[1], crop[2], crop[3], 0, 0, w, h);
          else this.drawPlaceholder(ctx, media, 0, 0, w, h);
        } else {
          this.drawReveal(ctx, src, crop, media, 0, 0, w, h, e, mix, i + pid.length, px);
        }
      }
      if (all) finished.push(pid);
    }
    this.videoOn = revealing;
    if (finished.length) this.setState({ done: { ...(this.state.done || {}), ...Object.fromEntries(finished.map((id) => [id, true])) } });
  }
  // ---- Whole-page flare: one SVG displacement filter over everything that scrolls (text, hero, images, footer) ----
  // Same maths as the shader: inside the bottom zone, sample x at 0.5 + (u - 0.5) / s, s = 1 + amount * k^2.
  // The map holds that offset per pixel (R channel, 2px per step, 128 = no move); speed scales it via feFuncR.
  flareMap() {
    const a = this.num('flareAmount', 0.28), z = Math.max(0.01, this.num('flareZone', 0.45));
    const key = a + '|' + z;
    if (key === this.flareKey || !this.flareImg) return;
    this.flareKey = key;
    const MW = 360, MH = 225, c = document.createElement('canvas');
    c.width = MW; c.height = MH;
    const g = c.getContext('2d'), im = g.createImageData(MW, MH);
    for (let j = 0; j < MH; j++) {
      const k = Math.max(0, Math.min(1, ((j + 0.5) / MH - (1 - z)) / z));
      const s = 1 + a * k * k;
      for (let i = 0; i < MW; i++) {
        const u = (i + 0.5) / MW, dx = (u - 0.5) * (1 / s - 1) * (this.state.vw || 1440);
        const o = (j * MW + i) * 4;
        im.data[o] = Math.max(0, Math.min(255, Math.round(128 + dx / 2)));
        im.data[o + 1] = 128; im.data[o + 2] = 128; im.data[o + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    this.flareImg.setAttribute('href', c.toDataURL());
    if (this.flareTopImg) { const c2 = document.createElement('canvas'); c2.width = MW; c2.height = MH; const g2 = c2.getContext('2d'); g2.translate(0, MH); g2.scale(1, -1); g2.drawImage(c, 0, 0); this.flareTopImg.setAttribute('href', c2.toDataURL()); }
  }
  // Top edge (Jofo, Dec 12): same flare and blur as the bottom, mirrored. It ramps in over the first 160px of scroll so the header is clean at rest.
  flareTop() {
    const sc = this.scroller;
    if (!sc) return;
    const t = this.props.topEdge === false ? 0 : (this.props.topEdgeMode === 'Always on' ? 1 : Math.max(0, Math.min(1, sc.scrollTop / 160)));
    if (this.ftDisp && this.ftOff && this.num('flareAmount', 0.3) > 0) { const S = 510 * t, o = (S * (128 / 255 - 0.5)).toFixed(3); this.ftDisp.setAttribute('scale', S.toFixed(1)); this.ftOff.setAttribute('dx', o); this.ftOff.setAttribute('dy', o); }
    if (this.ftStrip) this.ftStrip.style.opacity = String(this.num('blurStrength', 40) > 0 ? t : 0);
  }
  flareUpdate() {
    this.flareMap();
    const a = this.num('flareAmount', 0.28);
    if (!this.flareFunc || a <= 0) return;
    const f = 1;
    if (Math.abs(f - (this.flareF || 1)) < 0.005) return;
    this.flareF = f;
    this.flareFunc.setAttribute('slope', f.toFixed(4));
    this.flareFunc.setAttribute('intercept', ((128 / 255) * (1 - f)).toFixed(5));
  }
  drawPlaceholder(ctx, media, x, y, w, h) {
    ctx.fillStyle = '#BDBDB4';
    ctx.fillRect(x, y, w, h);
    if (!media.dataset.label) return;
    ctx.font = "500 11px 'Public Sans', system-ui, sans-serif";
    ctx.fillStyle = 'rgba(29,52,74,0.55)';
    ctx.textBaseline = 'bottom';
    ctx.fillText(media.dataset.label.toUpperCase(), x + 12, y + h - 10);
  }
  // One tile mid-reveal. e: eased progress 0..1. mix: 0 = pixel (mosaic resolving + blocks popping in), 1 = goo (blobs melting together)
  drawReveal(ctx, src, crop, media, x, y, w, h, e, mix, seed, px = 1) {
    const W = Math.max(1, Math.ceil(w)), H = Math.max(1, Math.ceil(h));
    const mk = (k, cw = W, ch = H) => { const c = (this.cv = this.cv || {})[k] || (this.cv[k] = document.createElement('canvas')); if (c.width < cw) c.width = cw; if (c.height < ch) c.height = ch; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, c.width, c.height); return [c, g]; };
    // Big images are scaled down to the tile once and cached: scaling a full-size photo on every frame was the main cost
    if (src && src.tagName !== 'VIDEO') { const c = this.tileCache(src, crop, W, H); if (c) { src = c; crop = [0, 0, W, H]; } }
    const RQ = px < 1 ? 1 : 0.25, QW = Math.max(1, Math.ceil(W * RQ)), QH = Math.max(1, Math.ceil(H * RQ));
    const rnd = (n) => { const v = Math.sin((n + 1) * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
    // 1. content, pixelated: cell shrinks to 1px as it lands (less pixelation the more goo)
    const [L, lg] = mk('layer');
    const cell = Math.max(1, Math.round(this.num('pixelSize', 96) * Math.pow(1 - e, 0.85) * (1 - mix)));
    lg.fillStyle = '#BDBDB4';
    lg.fillRect(0, 0, W, H);
    if (src) {
      if (cell > 1) {
        const [T, tg] = mk('tiny');
        const tw = Math.max(1, Math.ceil(W / cell)), th = Math.max(1, Math.ceil(H / cell));
        tg.drawImage(src, crop[0], crop[1], crop[2], crop[3], 0, 0, tw, th);
        lg.imageSmoothingEnabled = false;
        lg.drawImage(T, 0, 0, tw, th, 0, 0, tw * cell, th * cell);
        lg.imageSmoothingEnabled = true;
      } else {
        // Blur-to-sharp. A blurred frame has no fine detail, so while the blur is visible it is drawn at a quarter
        // of the size and scaled up (16x fewer pixels to blur); once it is nearly sharp, the full image is drawn.
        const bl = mix > 0 && e < 1 ? this.num('revealBlur', 16) * mix * Math.pow(1 - e, 1.5) : 0;
        if (bl > 1.5) {
          const [Q, qg] = mk('small', QW, QH);
          qg.filter = 'blur(' + (bl * RQ * px).toFixed(2) + 'px)';
          qg.drawImage(src, crop[0], crop[1], crop[2], crop[3], 0, 0, QW, QH);
          qg.filter = 'none';
          lg.drawImage(Q, 0, 0, QW, QH, 0, 0, W, H);
        } else {
          lg.drawImage(src, crop[0], crop[1], crop[2], crop[3], 0, 0, W, H);
        }
      }
    } else {
      this.drawPlaceholder(lg, media, 0, 0, W, H);
    }
    // 2. mask: random blocks (pixel) or blobs pulled together by the goo filter
    const [M, mg] = mix >= 0.5 ? mk('gmask', QW, QH) : mk('mask');
    mg.fillStyle = '#000';
    let MW = W, MH = H;
    if (mix >= 0.5) {
      // The goo mask is soft blobs, so it is drawn at a quarter size too (the filter's blur is scaled to match: 4 = 16 / 4)
      // Blobs are drawn plain, then the goo filter runs once over the small canvas (running it per blob, on a
      // full-size canvas, cost ~150ms a frame).
      MW = QW; MH = QH;
      const [B, bg] = mk('blobs', QW, QH);
      bg.fillStyle = '#000';
      const n = Math.round(this.num('gooBlobs', 16)), R = Math.max(QW, QH) * 0.55;
      for (let k = 0; k < n; k++) {
        const r = R * e * (0.45 + rnd(k * 3) * 0.9) * Math.min(1, e * 1.6 + rnd(k * 3 + 1) * 0.2);
        if (r < 0.25) continue;
        bg.beginPath();
        bg.arc(rnd(k * 3 + 1) * QW, rnd(k * 3 + 2) * QH, r, 0, Math.PI * 2);
        bg.fill();
      }
      mg.filter = 'url(#hp-goo-img)';
      mg.drawImage(B, 0, 0, QW, QH, 0, 0, QW, QH);
      mg.filter = 'none';
      if (e > 0.85) { mg.globalAlpha = (e - 0.85) / 0.15; mg.fillRect(0, 0, QW, QH); mg.globalAlpha = 1; }
    } else {
      const B = Math.max(16, cell);
      const cols = Math.ceil(W / B), rows = Math.ceil(H / B);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (rnd(r * cols + c) < e * 1.5) mg.fillRect(c * B, r * B, B, B);
    }
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(M, 0, 0, MW, MH, 0, 0, W, H);
    lg.globalCompositeOperation = 'source-over';
    ctx.drawImage(L, 0, 0, W, H, x, y, W, H);
  }
  // reveal strips + captions when they scroll in
  // rows after the first reveal once revealThreshold (0.9 = 90%) of their media strip is inside the viewport
  observeRow(el) { if (el) setTimeout(() => this.checkRows(), 0); }
  checkRows() {
    const sc = this.scroller, work = this.work;
    if (!sc || !work || this.state.phase < 2) return;
    const box = sc.getBoundingClientRect();
    const need = this.num('revealThreshold', 0.4);
    const ids = [];
    for (const row of work.querySelectorAll('article[data-id]')) {
      const id = row.dataset.id;
      if (id === this.firstId || (this.revealAt && this.revealAt[id] !== undefined)) continue;
      const strip = row.querySelector('[data-strip]');
      if (!strip) continue;
      const r = strip.getBoundingClientRect();
      const seen = Math.max(0, Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top));
      if (r.height > 0 && seen / Math.min(r.height, box.height) >= need) ids.push(id);
    }
    if (ids.length) this.startReveal(ids);
  }
  startReveal(ids) {
    this.revealAt = this.revealAt || {};
    const now = performance.now();
    ids.forEach((id) => { this.revealAt[id] = now; });
    this.setState({ revealed: { ...this.state.revealed, ...Object.fromEntries(ids.map((id) => [id, true])) } });
    this.glKick(this.ms('revealDuration', 1.4) + 4 * this.ms('revealStagger', 0.15) + 200);
  }
  showLabel(e, text) {
    const el = this.cursorLabel, sc = this.scroller;
    if (!el || !sc) return;
    const box = sc.getBoundingClientRect();
    const scale = 1;
    el.textContent = text;
    el.style.transform = 'translate(' + ((e.clientX - box.left) / scale + 14) + 'px,' + ((e.clientY - box.top) / scale + 18) + 'px)';
    el.style.opacity = '1';
  }
  workProjects() {
    // Max 4 media per project. No img = like-for-like placeholder container (label says what goes there).
    return [
      { id: 'anchorage', company: 'Anchorage Digital', highlight: 'Led USD banking, launching payments and interest that earned $1M in 3 months.', tags: ['Product'], date: 'Season TK', layout: 'A', link: '', status: 'soon',
        media: [
          { video: '/v5/media/anchorage-tour.mp4', poster: '/v5/media/anchorage-tour-poster.jpg', alt: 'Anchorage cash management app playing its own tour over The Creation of Adam' },
          { img: '/v5/media/anchorage-tile-4.jpg', alt: 'Trusted Destinations phone flow' },
          { img: '/v5/media/anchorage-wallet.jpg', alt: 'Virtual accounts charts' },
          { img: '/v5/media/anchorage-cash.jpg', alt: 'Anchorage cash management app' }
        ] },
      { id: 'chipp', company: 'Chipp.ai', highlight: 'Employee #4, grew from brand consultant to Head of Design.', tags: ['Product', 'Brand'], date: 'Season TK', layout: 'A', link: '', status: 'soon',
        media: [
          { video: '/v5/media/chipp-brand-reel.mp4', poster: '/demos/chipp/brand-reel-poster.jpg', alt: 'Chipp brand reel: the site and product scrolling by (v4 hero)' },
          { img: '/v5/media/chipp-tile-3.jpg', alt: 'Chipp brand system' },
          { img: '/v5/media/chipp-playbook.jpg', alt: 'Chipp brand playbook and RGD award' },
          { img: '/v5/media/chipp-playbook-overview.jpg', alt: 'Chipp brand playbook: overview, logo, voice, typography, color and illustration pages' }
        ] },
      { id: 'elevenlabs', company: 'ElevenLabs', highlight: 'Highlight TK', tags: ['Product', 'Build'], date: 'Season TK', layout: 'A', link: '', status: 'soon',
        media: [
          { video: '/v5/media/elevenlabs-hero.mp4', poster: '/v5/media/elevenlabs-hero-poster.jpg', alt: 'ElevenLabs voice studio demo playing over a warm gradient (v4 hero)' },
          { img: '/v5/media/elevenlabs-tile-2.jpg', alt: 'ElevenLabs product' },
          { img: '/v5/media/elevenlabs-tile-3.jpg', alt: 'ElevenLabs detail' }
        ] }
    ];
  }
  num(k, d) { const v = Number(this.props[k]); return Number.isFinite(v) ? v : d; }
  ms(k, d) { return Math.max(0, this.num(k, d) * 1000); }
  // Header floats over the page: hides while scrolling down, comes back on any scroll up (Jofo, Dec 13)
  hdrScroll() {
    const sc = this.scroller, h = this.hdr;
    if (!sc || !h) return;
    const y = sc.scrollTop, last = this._hy || 0;
    if (y < 72) { h.style.transform = 'none'; this._hy = y; return; }
    if (Math.abs(y - last) < 6) return;
    h.style.transform = y > last ? 'translateY(-100%)' : 'none';
    this._hy = y;
  }
  measure() {
    this.flareTop();
    const sc = this.scroller;
    if (!sc) return;
    const y = sc.scrollTop;
    const work = this.work ? this.work.offsetTop - 400 : 99999;
    const stage = this.stage;
    let active = y >= work ? 'work' : 'intro';
    let p = 0;
    if (stage) {
      const span = stage.offsetHeight - (this.scroller ? this.scroller.clientHeight : 900);
      p = Math.max(0, Math.min(1, (y - stage.offsetTop) / span));
      if (y >= stage.offsetTop - 450) active = 'end';
    }
    if (active !== this.state.active) this.setState({ active });
    if (Math.abs(p - (this.lastP ?? this.state.p)) > 0.002) { this.lastP = p; this.setP(p); }
    this.yiCheck(y);
  }
  // You're in: the stage starts where the ElevenLabs strip is youreInTrigger out of view, so it pins right then.
  // The pinned layer fades in over the work (ElevenLabs fades out under it) while the words goo-morph in.
  yiOld() { return (this.props.youreInStyle || 'Goo morph') === 'Rising gradient (old)'; }
  yiLayout() {
    const sc = this.scroller, st = this.stage;
    if (!sc || !st) return;
    let m = 0;
    {
      const row = sc.querySelector('article[data-id="elevenlabs"]') || Array.from(sc.querySelectorAll('article[data-id]')).pop();
      const strip = row && row.querySelector('[data-strip]');
      if (strip) {
        const R = sc.getBoundingClientRect(), k = R.width / sc.offsetWidth || 1;
        const top = (strip.getBoundingClientRect().top - R.top) / k + sc.scrollTop;
        const natural = st.offsetTop - (this.state.yiMargin || 0);
        m = Math.min(0, Math.round(top + strip.offsetHeight * this.num('youreInTrigger', 0.5) - natural));
      }
    }
    this.yiRowTop = undefined;
    if (m !== (this.state.yiMargin || 0)) this.setState({ yiMargin: m });
  }
  // ElevenLabs fades out with the scroll as it leaves: from youreInPrefade of its strip out of view (0 = its top at the
  // top of the screen, negative = earlier) until the You're in stage takes over
  yiPrefade(y) {
    const sc = this.scroller, st = this.stage;
    if (!sc || !st) return;
    const row = sc.querySelector('article[data-id="elevenlabs"]') || Array.from(sc.querySelectorAll('article[data-id]')).pop();
    const strip = row && row.querySelector('[data-strip]');
    if (!strip) return;
    const R = sc.getBoundingClientRect(), k = R.width / sc.offsetWidth || 1;
    this.yiRowTop = (strip.getBoundingClientRect().top - R.top) / k + sc.scrollTop;
    const a = this.yiRowTop + strip.offsetHeight * this.num('youreInPrefade', -0.25), b = Math.max(a + 1, st.offsetTop);
    const t = Math.max(0, Math.min(1, (y - a) / (b - a)));
    row.style.opacity = t <= 0 ? '' : String((1 - t).toFixed(3));
  }
  yiCheck(y) {
    this.yiPrefade(y);
    if (!this.stage || !this.yiLayer) return;
    const on = y >= this.stage.offsetTop - 1;
    if (this.yiShown === undefined) { this.yiShown = !on; }
    if (on === this.yiShown) return;
    this.yiShown = on;
    if (on) this.yiPlay(); else this.yiHide();
  }
  yiHide() {
    (this.yiAnims || []).forEach((a) => a.cancel()); this.yiAnims = [];
    cancelAnimationFrame(this.yiRaf);
    const L = this.yiLayer;
    L.style.pointerEvents = 'none';
    L.animate([{ opacity: Number(getComputedStyle(L).opacity) }, { opacity: 0 }], { duration: 300, easing: 'linear', fill: 'forwards' }).finished.then((a) => { L.style.opacity = '0'; }).catch(() => {});
    (this.yiLines || []).forEach((el) => { if (el) { el.style.transform = 'translateY(110%)'; el.style.opacity = '0'; } });
  }
  yiPlay() {
    const L = this.yiLayer, style = this.props.youreInStyle || 'Goo morph';
    (this.yiAnims || []).forEach((a) => a.cancel()); this.yiAnims = [];
    L.getAnimations().forEach((a) => a.cancel());
    const fade = this.ms('youreInFade', 1.4), dur = this.ms('youreInLine', 0.7), gap = dur * 0.6, start = fade * 0.25;
    L.style.pointerEvents = '';
    const la = L.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fade, easing: 'linear', fill: 'forwards' });
    la.finished.then(() => { L.style.opacity = '1'; la.cancel(); }).catch(() => {});
    if (this.yiOld()) { (this.yiLines || []).forEach((el) => { if (el) { el.style.transform = 'none'; el.style.opacity = ''; } }); return; }
    const lines = this.yiLines || [];
    const out = 'cubic-bezier(.22,1,.36,1)';
    lines.forEach((el, i) => {
      if (!el) return;
      el.style.opacity = '';
      const kf = style === 'Fade' ? [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }] : [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }];
      const an = el.animate(kf, { duration: style === 'Fade' ? dur * 1.4 : dur, delay: start + i * gap, easing: out, fill: 'both' });
      an.finished.then(() => { el.style.transform = 'none'; el.style.opacity = ''; an.cancel(); }).catch(() => {});
      this.yiAnims.push(an);
    });
    if (style !== 'Goo morph') return;
    const g = this.num('gooAmount', 22), blurs = this.yiBlurs || [];
    blurs.forEach((b) => b && b.setAttribute('stdDeviation', String(g)));
    this.setState({ yiGoo: true });
    const t0 = performance.now();
    const step = (now) => {
      const t = now - t0 - start;
      let done = true;
      blurs.forEach((b, i) => { if (!b) return; const k = Math.max(0, Math.min(1, (t - i * gap) / dur)); if (k < 1) done = false; b.setAttribute('stdDeviation', String(g * (1 - k))); });
      if (!done) this.yiRaf = requestAnimationFrame(step); else this.setState({ yiGoo: false });
    };
    this.yiRaf = requestAnimationFrame(step);
  }
  // Pixel dissolve from You're in into the footer. Perf (Jofo, Dec 13): the mask is drawn at 4px per cell (not 1440x900),
  // goes straight onto the section's style, and the page only re-renders when something else depends on p.
  draw(p) {
    const size = this.props.cell ?? 20, S = 4;
    const cols = Math.ceil(1440 / size), rows = Math.ceil(900 / size);
    if (!this.noise || this.noise.size !== size) {
      const n = [];
      for (let i = 0; i < cols * rows; i++) n.push(Math.random());
      this.noise = { size, n };
    }
    const c = this.dzCanvas || (this.dzCanvas = document.createElement('canvas'));
    if (c.width !== cols * S || c.height !== rows * S) { c.width = cols * S; c.height = rows * S; }
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#000';
    const t = Math.max(0, Math.min(1, (p - this.num('dissolveStart', 0.62)) / 0.32));
    for (let r = 0; r < rows; r++) {
      const fromBottom = (rows - 1 - r) / (rows - 1);
      for (let k = 0; k < cols; k++) {
        if (t < fromBottom * 0.72 + this.noise.n[r * cols + k] * 0.28) ctx.fillRect(k * S, r * S, S, S);
      }
    }
    const needRender = this.yiOld() || (p >= 0.9) !== (this.state.p >= 0.9);
    const seq = this.maskSeq = (this.maskSeq || 0) + 1;
    const apply = (mask) => {
      if (seq !== this.maskSeq) return;
      const sec = this.yiSec;
      if (sec && mask !== this.maskNow) { this.maskNow = mask; sec.style.webkitMaskImage = mask; sec.style.maskImage = mask; }
      if (needRender) this.setState({ p });
    };
    if (t <= 0 || t >= 1) { apply(t <= 0 ? 'none' : 'linear-gradient(transparent, transparent)'); return; }
    const url = c.toDataURL();
    const im = new Image();
    im.src = url;
    const swap = () => apply('url(' + url + ')');
    (im.decode ? im.decode() : Promise.resolve()).then(swap, swap);
  }
  setP(p) {
    this.pending = p;
    if (this.maskRaf) return;
    this.maskRaf = requestAnimationFrame(() => { this.maskRaf = 0; this.draw(this.pending); });
  }
  // ---- Secondary text (nav + hero info): one entrance, picked from the secondaryStyle Tweak ----
  secLines() {
    const root = this.scroller && this.scroller.closest('[data-hp-root]');
    const all = Array.from((root || document).querySelectorAll('[data-sl]'));
    // nav first, then the info under the headline
    return [...all.filter((l) => l.dataset.sl === 'nav'), ...all.filter((l) => l.dataset.sl === 'info')];
  }
  hideSecondary() {
    (this.secAnims || []).forEach((a) => a.cancel());
    this.secAnims = [];
    cancelAnimationFrame(this.secRaf);
    this.secLines().forEach((l) => {
      const si = l.querySelector('[data-si]');
      if (si) si.style.filter = '';
      l.querySelectorAll('[data-c]').forEach((c) => { if (c.firstChild) c.firstChild.nodeValue = c.dataset.ch; });
    });
    if (this.state.secShown) this.setState({ secShown: false });
  }
  playSecondary() {
    this.hideSecondary();
    const style = this.props.secondaryStyle || 'Fade up (today)';
    const D = this.ms('secondaryDuration', 0.5), S = this.ms('secondaryStagger', 0.05);
    const lines = this.secLines();
    const A = (el, kf, o) => { if (el && el.animate) this.secAnims.push(el.animate(kf, { fill: 'both', ...o })); };
    const out = 'cubic-bezier(.22,1,.36,1)';
    let w = 0, c = 0;
    const raf = [];
    lines.forEach((l, i) => {
      const si = l.querySelector('[data-si]'), bar = l.querySelector('[data-bar]');
      if (style === 'Fade up (today)') {
        A(l, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: this.ms('restDuration', 0.5), easing: 'linear' });
      } else if (style === 'Line mask') {
        A(si, [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: D, delay: i * S, easing: out });
      } else if (style === 'Word blur') {
        l.querySelectorAll('[data-w]').forEach((el) => {
          A(el, [{ opacity: 0, filter: 'blur(6px)', transform: 'translateY(4px)' }, { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' }], { duration: D, delay: w++ * S * 0.6, easing: 'ease-out' });
        });
      } else if (style === 'Wipe') {
        A(si, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: D, delay: i * S, easing: 'linear' });
      } else if (style === 'Ink bar') {
        const ease = 'cubic-bezier(.65,0,.35,1)';
        A(bar, [{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left', offset: 0.5 }, { transform: 'scaleX(1)', transformOrigin: 'right', offset: 0.501 }, { transform: 'scaleX(0)', transformOrigin: 'right' }], { duration: D * 1.4, delay: i * S, easing: ease });
        A(si, [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.501 }, { opacity: 1 }], { duration: D * 1.4, delay: i * S });
      } else if (style === 'Letter cascade') {
        l.querySelectorAll('[data-c]').forEach((el) => {
          A(el, [{ opacity: 0, transform: 'translateY(0.45em)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: D * 0.6, delay: c++ * S * 0.25, easing: out });
        });
      } else if (style === 'Scramble') {
        A(si, [{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: i * S });
        raf.push({ kind: 'scramble', chars: Array.from(l.querySelectorAll('[data-c]')), start: i * S });
      } else if (style === 'Goo') {
        A(si, [{ opacity: 0 }, { opacity: 1 }], { duration: D * 0.3, delay: i * S, easing: 'linear' });
        const f = (this.scroller && this.scroller.closest('[data-hp-root]') || document).querySelector('#hp-sg-' + i);
        if (si && f) { si.style.filter = 'url(#hp-sg-' + i + ')'; raf.push({ kind: 'goo', si, blur: f.querySelector('feGaussianBlur'), start: i * S }); }
      }
    });
    this.setState({ secShown: true });
    if (!raf.length) return;
    const glyphs = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz0123456789#%&*+/<>';
    const t0 = performance.now();
    const step = (now) => {
      const t = now - t0;
      let live = false;
      raf.forEach((r) => {
        const k = Math.max(0, Math.min(1, (t - r.start) / D));
        if (k < 1) live = true;
        if (r.kind === 'scramble') {
          const n = r.chars.length;
          r.chars.forEach((el, j) => {
            const node = el.firstChild;
            if (!node) return;
            const ch = el.dataset.ch;
            node.nodeValue = (k >= 1 || k > (j + 1) / (n + 1) || ch === ' ') ? ch : glyphs[(Math.random() * glyphs.length) | 0];
          });
        } else if (r.kind === 'goo') {
          if (r.blur) r.blur.setAttribute('stdDeviation', String(6 * Math.pow(1 - k, 1.6)));
          if (k >= 1) r.si.style.filter = '';
        }
      });
      if (live) this.secRaf = requestAnimationFrame(step);
    };
    // start blurry / scrambled straight away
    step(t0);
  }
  logoData() {
    const L = [
      ['Anchorage Digital', 'eab9be75af9743c4a5433ee2564130fb', 343, 96],
      ['Chipp', '8ce2492416de286753d439480c5e67c1', 336, 96],
      ['ElevenLabs', '882a5d5eb7306395e5c48bf0b69c4b1a', 746, 96],
      ['Immutable', '0737c76c0dd0a2f00afa1b45e5d33414', 288, 218],
      ['Polygon', 'dfd90146b2a789f72990bf2eefab355b', 576, 136],
      ['Consensys', '2c7608846f86d4a543267c647769eb75', 484, 182],
      ['RBC', '28ed677a47a4b403ec79066cbc743a8c', 310, 124],
      ['BMO', 'c79a57c0622db7a117f012aa3d717f00', 416, 160],
      ['CIBC', '463a3f555b3a300bcb3a9dd922561723', 430, 98],
      ['Socious', 'e260efe6bcc56abfc32666d1e344aa35', 368, 94],
      ['Saferoot', 'fae7cf0f8a600da10f82d6d0b09308f5', 402, 90],
      ['Dredd', '7461f0d1d2169716d48e1fb1895e1848', 504, 64],
      ['HaloDAO', 'd0f890c319000ec1e836478e71e839e4', 440, 96],
      ['Arternal', 'c43e5e2de745c0e04e9f1eb6bcd83d47', 430, 46]
    ];
    return L.map(([name, id, w, h]) => ({ name, src: ({"eab9be75af9743c4a5433ee2564130fb": "/v5/logos/anchorage.png", "8ce2492416de286753d439480c5e67c1": "/v5/logos/chipp.png", "882a5d5eb7306395e5c48bf0b69c4b1a": "/v5/logos/elevenlabs.png", "0737c76c0dd0a2f00afa1b45e5d33414": "/v5/logos/immutable.png", "dfd90146b2a789f72990bf2eefab355b": "/v5/logos/polygon.png", "2c7608846f86d4a543267c647769eb75": "/v5/logos/consensys.png", "28ed677a47a4b403ec79066cbc743a8c": "/v5/logos/rbc.png", "c79a57c0622db7a117f012aa3d717f00": "/v5/logos/bmo.png", "463a3f555b3a300bcb3a9dd922561723": "/v5/logos/cibc.png", "e260efe6bcc56abfc32666d1e344aa35": "/v5/logos/socious.png", "69ada86696fb10891a28278d65bc9679": "/v5/logos/oamo.png", "fae7cf0f8a600da10f82d6d0b09308f5": "/v5/logos/saferoot.png", "7461f0d1d2169716d48e1fb1895e1848": "/v5/logos/dredd.png", "d0f890c319000ec1e836478e71e839e4": "/v5/logos/halodao.png", "c43e5e2de745c0e04e9f1eb6bcd83d47": "/v5/logos/arternal.png"})[id], ar: w / h }));
  }
  // size by optical area so wide wordmarks and stacked marks read the same weight
  logoBox(l, maxW, maxH) {
    const k = this.num('logoSize', 1);
    let h = Math.sqrt(1500 * k * k / l.ar), w = h * l.ar;
    if (w > maxW) { w = maxW; h = w / l.ar; }
    if (h > maxH) { h = maxH; w = h * l.ar; }
    return { w: Math.round(w), h: Math.round(h) };
  }
  setLogoImg(img, l, maxW, maxH) {
    const b = this.logoBox(l, maxW, maxH);
    img.src = l.src; img.alt = l.name; img.width = b.w; img.height = b.h;
    img.style.width = b.w + 'px'; img.style.height = b.h + 'px';
    img.dataset.name = l.name;
    const look = this.logoLookNow || 'Hairline grid';
    img.style.filter = look === 'Ink tiles' ? 'brightness(0) invert(0.86) sepia(0.12)' : '';
    img.style.opacity = look === 'Muted' ? '0.4' : '';
    img.style.transition = look === 'Muted' ? 'opacity 0.3s linear' : '';
  }
  logoStop() { clearInterval(this.logoTimer); clearTimeout(this.logoKick); (this.logoAnims || []).forEach((a) => a.cancel()); this.logoAnims = []; }
  logoBuild() {
    const root = this.logoRoot;
    if (!root) return;
    this.logoStop();
    root.innerHTML = '';
    const style = this.props.logoStyle || 'Grid swap';
    const ink = '#1D344A', line = 'rgba(29,52,74,0.16)', look = this.props.logoLook || 'Hairline grid';
    const grid = look === 'Hairline grid' || look === 'Muted';
    this.logoLookNow = look;
    const all = this.logoData();
    // shuffled queue; Anchorage, Chipp, ElevenLabs lead
    const rest = all.slice(3).sort(() => Math.random() - 0.5);
    this.logoQueue = [...all.slice(0, 3), ...rest];
    const take = () => { const l = this.logoQueue.shift(); this.logoQueue.push(l); return l; };
    const A = (el, kf, o) => { if (el && el.animate) { const a = el.animate(kf, { fill: 'both', ...o }); this.logoAnims.push(a); return a; } };
    this.logoA = A;
    const colW = root.getBoundingClientRect().width || 960;
    if (style === 'Spotlight') {
      root.style.display = 'flex'; root.style.alignItems = 'center'; root.style.gap = '24px';
      root.style.gridTemplateColumns = '';
      root.style.borderTop = grid ? '1px solid ' + line : 'none'; root.style.paddingTop = grid ? '20px' : '0';
      const lab = document.createElement('p');
      lab.textContent = 'Trusted by teams at';
      Object.assign(lab.style, { margin: '0', fontSize: '13px', lineHeight: '20px', color: 'rgba(29,52,74,0.55)', fontFamily: "'Public Sans', system-ui, sans-serif", whiteSpace: 'nowrap' });
      const slot = document.createElement('div');
      slot.setAttribute('role', 'listitem');
      Object.assign(slot.style, { position: 'relative', flex: '1', maxWidth: '260px', minWidth: '120px', height: '64px', overflow: 'hidden' });
      const count = document.createElement('p');
      Object.assign(count.style, { margin: '0 0 0 auto', fontFamily: "'Public Sans', system-ui, sans-serif", fontSize: '11px', letterSpacing: '0.04em', color: 'rgba(29,52,74,0.55)' });
      root.append(lab, slot, count);
      const mk = () => { const im = document.createElement('img'); Object.assign(im.style, { position: 'absolute', left: '0', top: '50%', transform: 'translateY(-50%)', display: 'block' }); im.draggable = false; slot.appendChild(im); return im; };
      let cur = mk(), n = 1;
      const place = (im, l) => { const b = this.logoBox(l, 240, 56); this.setLogoImg(im, { ...l, ar: l.ar }, b.w * 1.6, b.h * 1.6); };
      const big = (im, l) => { const k = this.num('logoSize', 1); let h = Math.sqrt(4200 * k * k / l.ar), w = h * l.ar; if (w > 240) { w = 240; h = w / l.ar; } if (h > 56) { h = 56; w = h * l.ar; } im.src = l.src; im.alt = l.name; im.style.width = Math.round(w) + 'px'; im.style.height = Math.round(h) + 'px'; };
      const pad = (v) => String(v).padStart(2, '0');
      big(cur, take()); count.textContent = pad(n) + ' / ' + pad(all.length);
      this.logoTick = () => {
        const nx = mk(); big(nx, take()); n = n % all.length + 1;
        const D = 700, e = 'cubic-bezier(.22,1,.36,1)';
        A(cur, [{ opacity: 1, filter: 'blur(0px)', transform: 'translateY(-50%)' }, { opacity: 0, filter: 'blur(10px)', transform: 'translateY(-90%)' }], { duration: D, easing: e });
        A(nx, [{ opacity: 0, filter: 'blur(10px)', transform: 'translateY(-10%)' }, { opacity: 1, filter: 'blur(0px)', transform: 'translateY(-50%)' }], { duration: D, easing: e });
        const old = cur; cur = nx; setTimeout(() => old.remove(), D + 50);
        count.textContent = pad(n) + ' / ' + pad(all.length);
      };
    } else {
      const side = (this.props.logoPlace || 'Right of info') !== 'Below info';
      const N = side ? Math.max(2, Math.min(6, Math.round(this.num('logoSideCount', 3)))) : Math.max(3, Math.min(8, Math.round(this.num('logoCount', 6))));
      const CH = side ? 64 : 88;
      const tiles = look === 'Tiles' || look === 'Ink tiles', ruled = look === 'Rule + label';
      root.style.display = 'grid'; root.style.gridTemplateColumns = (ruled ? 'auto ' : '') + 'repeat(' + N + ', 1fr)'; root.style.gap = tiles ? '8px' : '0';
      root.style.borderTop = ruled ? '1px solid ' + line : 'none'; root.style.paddingTop = '0'; root.style.alignItems = 'center';
      let labW = 0;
      if (ruled) {
        const lab = document.createElement('p');
        lab.textContent = 'SELECTED TEAMS';
        Object.assign(lab.style, { margin: '0', paddingRight: '24px', fontFamily: "'Public Sans', system-ui, sans-serif", fontSize: '11px', letterSpacing: '0.06em', color: 'rgba(29,52,74,0.55)', whiteSpace: 'nowrap' });
        root.appendChild(lab); labW = lab.getBoundingClientRect().width || 120;
      }
      const cw = (colW - labW - (tiles ? 8 * (N - 1) : 0)) / N, maxW = Math.min(132, cw - 32), maxH = 40;
      this.logoCells = [];
      for (let i = 0; i < N; i++) {
        const c = document.createElement('div');
        c.setAttribute('role', 'listitem');
        Object.assign(c.style, { position: 'relative', height: CH + 'px', overflow: 'hidden', perspective: '600px',
          borderTop: grid ? '1px solid ' + line : 'none', borderBottom: grid ? '1px solid ' + line : 'none',
          borderLeft: grid ? '1px solid ' + line : 'none', borderRight: grid && i === N - 1 ? '1px solid ' + line : 'none',
          background: look === 'Tiles' ? 'rgba(29,52,74,0.06)' : look === 'Ink tiles' ? '#1D344A' : 'transparent' });
        if (look === 'Muted') { c.addEventListener('mouseenter', () => c.querySelectorAll('img').forEach((m) => { m.style.opacity = '1'; })); c.addEventListener('mouseleave', () => c.querySelectorAll('img').forEach((m) => { m.style.opacity = '0.4'; })); }
        const im = document.createElement('img');
        im.draggable = false;
        Object.assign(im.style, { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', display: 'block', backfaceVisibility: 'hidden' });
        this.setLogoImg(im, take(), maxW, maxH);
        c.appendChild(im);
        root.appendChild(c);
        this.logoCells.push({ c, im, cw });
      }
      const ctr = 'translate(-50%,-50%)';
      let last = -1;
      const pick = () => { let i; do { i = (Math.random() * N) | 0; } while (i === last && N > 1); last = i; return i; };
      const fresh = (cell) => { const im = document.createElement('img'); im.draggable = false; Object.assign(im.style, { position: 'absolute', left: '50%', top: '50%', transform: ctr, display: 'block', backfaceVisibility: 'hidden' }); this.setLogoImg(im, take(), maxW, maxH); cell.c.appendChild(im); return im; };
      const swapIn = (cell, nx, D) => { const old = cell.im; cell.im = nx; setTimeout(() => { old.remove(); if (nx.getAnimations) nx.getAnimations().forEach((a) => a.cancel()); }, D + 60); };
      if (style === 'Grid swap') {
        this.logoTick = () => {
          const cell = this.logoCells[pick()], nx = fresh(cell), D = 900;
          const bf = nx.style.filter ? nx.style.filter + ' ' : '', bo = nx.style.opacity ? Number(nx.style.opacity) : 1;
          A(cell.im, [{ opacity: bo, filter: bf + 'blur(0px)' }, { opacity: 0, filter: bf + 'blur(8px)' }], { duration: D * 0.55, easing: 'linear' });
          A(nx, [{ opacity: 0, filter: bf + 'blur(8px)' }, { opacity: 0, filter: bf + 'blur(8px)', offset: 0.35 }, { opacity: bo, filter: bf + 'blur(0px)' }], { duration: D, easing: 'linear' });
          swapIn(cell, nx, D);
        };
      } else if (style === 'Slot roll') {
        this.logoTick = () => {
          const cell = this.logoCells[pick()], nx = fresh(cell), D = 650, e = 'cubic-bezier(.65,0,.35,1)';
          A(cell.im, [{ transform: ctr }, { transform: 'translate(-50%,-50%) translateY(-' + CH + 'px)' }], { duration: D, easing: e });
          A(nx, [{ transform: 'translate(-50%,-50%) translateY(' + CH + 'px)' }, { transform: ctr }], { duration: D, easing: e });
          swapIn(cell, nx, D);
        };
      } else if (style === 'Flip wave') {
        this.logoTick = () => {
          const D = 600, e = 'cubic-bezier(.65,0,.35,1)';
          this.logoCells.forEach((cell, i) => {
            const nx = fresh(cell), d = i * 90;
            A(cell.im, [{ transform: ctr + ' rotateX(0deg)' }, { transform: ctr + ' rotateX(90deg)' }], { duration: D / 2, delay: d, easing: 'cubic-bezier(.55,0,1,.45)' });
            A(nx, [{ transform: ctr + ' rotateX(-90deg)' }, { transform: ctr + ' rotateX(-90deg)', offset: 0.5 }, { transform: ctr + ' rotateX(0deg)' }], { duration: D, delay: d, easing: 'linear' });
            swapIn(cell, nx, D + d);
          });
        };
      } else if (style === 'Pixel swap') {
        // two-way mosaic: old logo coarsens to blocks, new one resolves out of them
        this.logoTick = () => {
          const cell = this.logoCells[pick()], nx = fresh(cell), D = 900;
          const cv = document.createElement('canvas'), dpr = 2, W = Math.round(cell.cw), H = CH;
          cv.width = W * dpr; cv.height = H * dpr;
          Object.assign(cv.style, { position: 'absolute', inset: '0', width: W + 'px', height: H + 'px', pointerEvents: 'none' });
          cell.c.appendChild(cv);
          const ctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
          const oldIm = cell.im;
          oldIm.style.visibility = 'hidden'; nx.style.visibility = 'hidden';
          const draw = (im, px, alpha) => {
            const w = parseFloat(im.style.width), h = parseFloat(im.style.height);
            const x = (W - w) / 2, y = (H - h) / 2;
            const sw = Math.max(1, Math.round(W / px)), sh = Math.max(1, Math.round(H / px));
            off.width = sw; off.height = sh;
            octx.clearRect(0, 0, sw, sh);
            try { octx.drawImage(im, x / W * sw, y / H * sh, w / W * sw, h / H * sh); } catch (e) {}
            ctx.imageSmoothingEnabled = false; ctx.globalAlpha = alpha;
            ctx.drawImage(off, 0, 0, sw, sh, 0, 0, W * dpr, H * dpr);
          };
          const t0 = performance.now();
          const step = (now) => {
            const k = Math.min(1, (now - t0) / D);
            ctx.clearRect(0, 0, cv.width, cv.height);
            const steps = [1, 3, 6, 10, 16];
            if (k < 0.5) { const q = k / 0.5; draw(oldIm, steps[Math.min(4, Math.floor(q * 5))], 1 - Math.max(0, q - 0.7) / 0.3); }
            else { const q = (k - 0.5) / 0.5; draw(nx, steps[Math.max(0, 4 - Math.floor(q * 5))], Math.min(1, q / 0.3)); }
            if (k < 1) requestAnimationFrame(step); else { nx.style.visibility = ''; cv.remove(); oldIm.remove(); }
          };
          requestAnimationFrame(step);
          cell.im = nx;
        };
      }
    }
    const every = Math.max(800, this.num('logoInterval', 2.4) * 1000);
    this.logoKick = setTimeout(() => { if (this.logoTick) this.logoTick(); this.logoTimer = setInterval(() => { if (!document.hidden && this.logoTick) this.logoTick(); }, every); }, every);
  }
  scrollTo(top) { if (this.scroller) this.scroller.scrollTo({ top, behavior: 'smooth' }); }
  renderVals() {
    const ph = this.state.phase, h = this.state.hover, act = this.state.active;
    // replay the load-in whenever a timing tweak changes
    if (this.started) setTimeout(() => this.glKick(1500), 0);
    const key = ['lineDuration', 'lineStagger', 'gooAmount', 'restDelay', 'restDuration', 'revealMix', 'revealBlur', 'gooBlobs', 'revealDuration', 'revealStagger', 'pixelSize', 'firstRevealDelay', 'revealThreshold'].map((k) => this.props[k]).join('|');
    if (this.started && this.tweakKey !== undefined && key !== this.tweakKey) setTimeout(() => this.intro(), 0);
    this.tweakKey = key;
    const yiKey = [this.props.youreInStyle, this.props.youreInTrigger, this.state.vw, this.props.rowGap].join('|');
    if (this.yiKey !== undefined && yiKey !== this.yiKey) setTimeout(() => { this.yiShown = undefined; if (this.yiLayer) { this.yiLayer.getAnimations().forEach((a) => a.cancel()); this.yiLayer.style.opacity = '0'; } (this.yiLines || []).forEach((el) => { if (el) el.style.transform = this.yiOld() ? 'none' : 'translateY(110%)'; }); this.yiLayout(); this.measure && this.measure(); }, 450);
    this.yiKey = yiKey;
    const logoKey = ['logoStyle', 'logoPlace', 'logoSideCount', 'logoInterval', 'logoCount', 'logoLook', 'logoSize', 'vw'].map((k) => k === 'vw' ? this.state.vw : this.props[k]).join('|');
    if (this.logoRoot && this.logoKey !== undefined && logoKey !== this.logoKey) setTimeout(() => this.logoBuild(), 0);
    this.logoKey = logoKey;
    const secKey = ['secondaryStyle', 'secondaryDuration', 'secondaryStagger'].map((k) => this.props[k]).join('|');
    if (this.started && this.secKey !== undefined && secKey !== this.secKey && this.state.phase >= 2) setTimeout(() => this.playSecondary(), 0);
    this.secKey = secKey;
    const rd = this.num('restDuration', 0.5);
    // whole-page flare: rebuild its map when the flare Tweaks change
    this.flareOn = this.num('flareAmount', 0.28) > 0;
    if (this.flareImg && this.flareKey !== this.num('flareAmount', 0.28) + '|' + Math.max(0.01, this.num('flareZone', 0.45))) setTimeout(() => this.flareUpdate(), 0);
    const vw = this.state.vw, GUTTER = 184;
    const col = Math.min(960, vw - GUTTER * 2);
    const projects = [
      { label: 'Anchorage', href: undefined },
      { label: 'Chipp.ai', href: undefined },
      { label: 'ElevenLabs', href: undefined }
    ];
    const topDefs = [
      { id: 'intro', label: 'Intro', go: () => this.scrollTo(0) },
      { id: 'work', label: 'Work', go: () => this.scrollTo(this.work ? this.work.offsetTop - 120 : 0) },
      { id: 'about', label: 'About', go: () => { window.location.href = '/about'; } }
    ];
    const tops = topDefs.map((d, i) => ({
      label: d.label,
      chars: d.label.split('').map((ch) => ({ ch })),
      go: d.go,
      color: act === d.id ? '#FFFFFF' : 'rgba(255,255,255,0.6)',
      o: ph >= 2 ? 1 : 0,
      x: ph >= 2 ? 'translateX(0)' : 'translateX(-6px)',
      delay: 0 + 'ms',
      subH: d.id === 'work' && h ? (projects.length * 24) + 'px' : '0px',
      subs: d.id === 'work' ? projects.map((p, j) => ({
        label: p.label, href: p.href,
        o: h ? 1 : 0,
        x: h ? 'translateX(0)' : 'translateX(-6px)',
        delay: (h ? 60 + j * 30 : 0) + 'ms'
      })) : []
    }));
    const stats = ['5 years of leadership', '1,400 user interviews', '300 mentorship sessions', '15 0 → 1 launches'];
    const marquee = [...stats, ...stats, ...stats, ...stats].map((text) => ({ text }));
    return {
      setBlur0: (el) => { (this.blurs = this.blurs || [])[0] = el; if (el) this.start(); },
      setBlur1: (el) => { (this.blurs = this.blurs || [])[1] = el; },
      setBlur2: (el) => { (this.blurs = this.blurs || [])[2] = el; },
      goo0: this.state.goo && this.state.settled <= 0 ? 'url(#hp-goo-0)' : 'none',
      setLine0: (el) => { (this.lines = this.lines || [])[0] = el; },
      goo1: this.state.goo && this.state.settled <= 1 ? 'url(#hp-goo-1)' : 'none',
      setLine1: (el) => { (this.lines = this.lines || [])[1] = el; },
      goo2: this.state.goo && this.state.settled <= 2 ? 'url(#hp-goo-2)' : 'none',
      setLine2: (el) => { (this.lines = this.lines || [])[2] = el; },
      setScroller: (el) => { this.scroller = el; },
      setCanvas: (el) => { this.canvas = el; },
      setYiSec: (el) => { this.yiSec = el; if (el && this.maskNow) { el.style.webkitMaskImage = this.maskNow; el.style.maskImage = this.maskNow; } },
      refIntro: () => {},
      refWork: (el) => { this.work = el; },
      refStage: (el) => { this.stage = el; },
      setYiLayer: (el) => { if (el && el !== this.yiLayer) { this.yiLayer = el; el.style.opacity = '0'; el.style.pointerEvents = 'none'; setTimeout(() => this.yiLayout(), 300); } },
      setYi0: (el) => { (this.yiLines = this.yiLines || [])[0] = el; if (el && !this.yiOld() && !this.yiShown) el.style.transform = 'translateY(110%)'; },
      setYi1: (el) => { (this.yiLines = this.yiLines || [])[1] = el; if (el && !this.yiOld() && !this.yiShown) el.style.transform = 'translateY(110%)'; },
      setYiBlur0: (el) => { (this.yiBlurs = this.yiBlurs || [])[0] = el; },
      setYiBlur1: (el) => { (this.yiBlurs = this.yiBlurs || [])[1] = el; },
      yiMargin: (this.state.yiMargin || 0) + 'px',
      yiGoo0: this.state.yiGoo ? 'url(#yi-goo-0)' : 'none',
      yiGoo1: this.state.yiGoo ? 'url(#yi-goo-1)' : 'none',
      setHdr: (el) => { this.hdr = el; },
      onScroll: () => { this.hdrScroll(); this.measure(); this.checkRows(); this.glKick(0); },
      rd: rd + 's',
      domMediaO: this.state.gl ? 0 : 1,
      filterPad: '0px',
      rowGap: this.num('rowGap', 96) + 'px',
      setWorkList: () => {},
      setCursorLabel: (el) => { this.cursorLabel = el; },
      stripScroll: () => this.glKick(0),
      guardClick: (e) => { if (this.dragMoved) { e.preventDefault(); this.dragMoved = false; } },
      filters: ['All', 'Product', 'Brand', 'Build'].map((f) => ({
        label: f, on: String(this.state.filter === f),
        color: this.state.filter === f ? '#F8651B' : '#0E0E0E',
        pick: () => { this.setState({ filter: f }); this.glKick(700); }
      })),
      projects: this.workProjects().map((p) => {
        const on = !!this.state.revealed[p.id];
        const W = vw - (vw - col) / 2 - 6, G = 8;
        let rowH, tiles;
        const item = (m) => ({ img: m.img || '', video: m.video || '', poster: m.poster || '', alt: m.alt, ph: (m.img || m.video) ? '' : m.alt, imgDisplay: m.img ? 'block' : 'none', videoDisplay: m.video ? 'block' : 'none', phDisplay: (m.img || m.video) ? 'none' : 'block' });
        if (p.layout === 'A') {
          const w1 = Math.round(W * 0.88);
          rowH = Math.round(w1 * 9 / 16);
          const stackW = Math.round(((rowH - G) / 2) * 16 / 9);
          tiles = [
            { w: w1 + 'px', items: [item(p.media[0])] },
            { w: stackW + 'px', items: [item(p.media[1]), item(p.media[2])] },
            // the wide fourth tile only when there is a fourth image (ElevenLabs has three, Jofo Dec 13)
            ...(p.media[3] ? [{ w: Math.round(rowH * 2) + 'px', items: [item(p.media[3])] }] : [])
          ];
        } else {
          const lw = Math.round(W * 0.33);
          rowH = Math.round(((lw * 9 / 16) * 2) + G);
          tiles = [
            { w: lw + 'px', items: [item(p.media[0]), item(p.media[1])] },
            { w: (W - lw - G) + 'px', items: [item(p.media[2])] }
          ];
        }
        const label = p.status === 'live' ? 'View live site' : (p.link ? 'View case study' : 'Coming soon');
        const drag = this.state.dragging === p.id;
        return {
          id: p.id, company: p.company, highlight: p.highlight, date: p.date,
          tagText: p.tags.map((t) => t.toUpperCase()).join(' / '),
          href: p.link || '#', noLink: String(!p.link), linkPE: p.link ? 'auto' : 'none', tab: p.link ? '0' : '-1',
          chipDisplay: p.status === 'soon' ? 'block' : 'none',
          stripLabel: p.company + ' media, scroll sideways',
          rowH: rowH + 'px', tiles,
          cursor: p.layout === 'A' ? (drag ? 'grabbing' : 'grab') : 'default',
          mediaO: (this.state.done || {})[p.id] ? 1 : 0, tileBg: (this.state.done || {})[p.id] ? '#BDBDB4' : 'transparent', rvDisplay: (this.state.done || {})[p.id] ? 'none' : 'block',
          revO: on ? 1 : 0, revF: on ? 'blur(0px)' : 'blur(9px)', revY: on ? 'translateY(0)' : 'translateY(12px)',
          stripO: on || this.state.gl ? 1 : 0, stripF: on || this.state.gl ? 'blur(0px)' : 'blur(9px)', stripY: on || this.state.gl ? 'translateY(0)' : 'translateY(12px)',
          setRow: (el) => { if (el && !el.__obs) { el.__obs = 1; this.observeRow(el); } },
          down: (e) => {
            if (p.layout !== 'A') return;
            const el = e.currentTarget;
            this.drag = { el, x: e.clientX, sl: el.scrollLeft };
            this.dragMoved = false;
            if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
            this.setState({ dragging: p.id });
          },
          move: (e) => {
            this.showLabel(e, label);
            const d = this.drag;
            if (!d || d.el !== e.currentTarget) return;
            const box = this.scroller.getBoundingClientRect();
            const dx = (e.clientX - d.x) / (1);
            if (Math.abs(dx) > 4) this.dragMoved = true;
            d.el.scrollLeft = d.sl - dx;
          },
          up: () => { this.drag = null; if (this.state.dragging) this.setState({ dragging: '' }); },
          leave: () => { if (this.cursorLabel) this.cursorLabel.style.opacity = '0'; }
        };
      }),

      setGL: () => {},
      accentW: ({ ExtraLight: 200, Light: 300, Regular: 400 })[this.props.heroAccentWeight || 'ExtraLight'] || 200,
      setFlareTopImg: (el) => { if (el && el !== this.flareTopImg) { this.flareTopImg = el; this.flareKey = ''; el.setAttribute('width', String(this.state.vw || 1440)); setTimeout(() => this.flareMap(), 0); } },
      setFlareTopDisp: (el) => { this.ftDisp = el; },
      setFlareTopOff: (el) => { this.ftOff = el; },
      setTopStrip: (el) => { this.ftStrip = el; if (el) setTimeout(() => this.flareTop(), 0); },
      _ft: (setTimeout(() => this.flareTop(), 0), ''),
      setFlareImg: (el) => { if (el && el !== this.flareImg) { this.flareImg = el; this.flareKey = ''; setTimeout(() => this.flareUpdate(), 0); } },
      setFlareFunc: (el) => { if (el) this.flareFunc = el; },
      pageFlare: this.flareOn ? 'url(#hp-flare)' : 'none',
      imgLoaded: () => this.glKick(100),
      wideW: Math.min(1200, vw - GUTTER * 2) + 'px',

      stripH: this.num('blurHeight', 120) + 'px',
      stripO: this.num('blurStrength', 12) > 0 ? 1 : 0,
      blurLayersTop: [0, 1, 2, 3].map((i) => ({
        blur: (this.num('blurStrength', 12) * Math.pow(2, i - 3)).toFixed(2) + 'px',
        mask: 'linear-gradient(to top, transparent ' + (i * 25) + '%, #000 ' + ((i + 1) * 25) + '%)'
      })),
      blurLayers: [0, 1, 2, 3].map((i) => ({
        blur: (this.num('blurStrength', 12) * Math.pow(2, i - 3)).toFixed(2) + 'px',
        mask: 'linear-gradient(to bottom, transparent ' + (i * 25) + '%, #000 ' + ((i + 1) * 25) + '%)'
      })),
      colW: col + 'px',
      rowPad: ((vw - col) / 2) + 'px',
      inO: ph >= 2 ? 1 : 0,
      vwPx: vw + 'px',
      bkTime: this.bkTime(),
      widths: [1440, 1280, 1100, 1024, 768].map((w) => ({
        label: w,
        pick: () => { this.setState({ vw: w }); setTimeout(() => { this.measure(); this.glKick(600); if (this.flareImg) this.flareImg.setAttribute('width', String(w)); if (this.flareTopImg) this.flareTopImg.setAttribute('width', String(w)); }, 450); },
        bg: w === vw ? '#E9E9E4' : 'transparent',
        fg: w === vw ? '#0F2132' : '#E9E9E4'
      })),
      secO: this.state.secShown ? 1 : 0,
      ...(() => {
        const place = this.props.logoPlace || 'Right of info', side = place !== 'Below info';
        // beside the info row the wall adds no height, so the hero (and the case study under it) moves up
        return { introH: Math.round(this.num('introHeight', 680) - (side ? 150 : 0)) + 'px', logoDir: place === 'Left of info' ? 'row-reverse' : side ? 'row' : 'column',
          logoAlign: side ? 'center' : 'stretch', logoGap: side ? '56px' : '56px' };
      })(),
      setLogoWall: (el) => { if (el && el !== this.logoRoot) { this.logoRoot = el; setTimeout(() => this.logoBuild(), 0); } else if (!el) { this.logoStop(); this.logoRoot = null; } },
      inY: ph >= 2 ? 'translateY(0)' : 'translateY(12px)',
      inX: ph >= 2 ? 'translateX(0)' : 'translateX(40px)',
      navO: act === 'end' ? 0 : 1,
      tops,
      subIndent: h ? '16px' : '0px',
      hoverOn: () => this.setState({ hover: true }),
      hoverOff: () => this.setState({ hover: false }),
      cards: [
        { name: 'Anchorage Digital', line: 'USD banking, payments and interest', w: '739px', img: '/v5/media/anchorage-cash.jpg', alt: 'Anchorage cash management app', href: undefined },
        { name: 'Chipp.ai', line: 'Head of Design, employee #4', w: '374px', img: '/v5/media/chipp-tile-3.jpg', alt: 'Chipp.ai product', href: undefined },
        { name: 'ElevenLabs', line: 'Voice AI', w: '666px', img: '/v5/media/elevenlabs-tile-2.jpg', alt: 'ElevenLabs product', href: undefined }
      ],
      marquee,
      mask: this.state.mask,
      topEvents: this.state.p >= 0.9 ? 'none' : 'auto',
      // glow: rises from the bottom edge and spreads until it fills the screen (p 0.05 -> 0.5); words fade up with it
      ...(() => { const g = Math.max(0, Math.min(1, (this.state.p - 0) / Math.max(0.05, this.num('glowSpan', 0.45)))); const old = this.yiOld(), glowR = 'ellipse ' + Math.round(40 + 1500 * g) + 'px ' + Math.round(30 + 760 * g) + 'px';
        return { glowR, yiBg: old ? 'radial-gradient(' + glowR + ' at 50% 115%, #1D344A 0%, #2B5079 38%, #5F8AB5 62%, #A9C2DA 82%, rgba(169,194,218,0) 100%)' : 'none',
          yiColor: old ? 'transparent' : '#1D344A', yiFill: old ? 'transparent' : '#1D344A',
          wordsO: old ? Math.min(1, g * 6).toFixed(3) : 1, wordsY: old ? ((1 - g) * 54).toFixed(1) + 'px' : '0px' }; })(),
      toTop: () => this.scrollTo(0),
      replay: () => { if (this.scroller) this.scroller.scrollTop = 0; this.intro(); }
    };
  }
}




const DEFAULTS = {
  "heroAccentWeight": "ExtraLight",
  "topEdge": true,
  "topEdgeMode": "Always on",
  "youreInStyle": "Rising gradient (old)",
  "youreInTrigger": 0.5,
  "youreInPrefade": -0.25,
  "youreInFade": 1.4,
  "youreInLine": 0.7,
  "logoStyle": "Slot roll",
  "logoPlace": "Right of info",
  "logoInterval": 2.1,
  "logoCount": 5,
  "logoSideCount": 4,
  "logoLook": "Hairline grid",
  "logoSize": 1,
  "introHeight": 620,
  "glowSpan": 0.45,
  "dissolveStart": 0.62,
  "secondaryStyle": "Line mask",
  "secondaryDuration": 0.5,
  "secondaryStagger": 0,
  "firstRevealDelay": 0,
  "revealThreshold": 0.4,
  "rowGap": 96,
  "revealMix": 1,
  "revealBlur": 16,
  "gooBlobs": 16,
  "revealDuration": 2,
  "revealStagger": 0.15,
  "pixelSize": 54,
  "flareAmount": 0.3,
  "flareZone": 0.14,
  "blurStrength": 40,
  "blurHeight": 80,
  "lineDuration": 0.4,
  "lineStagger": 0.3,
  "gooAmount": 22,
  "restDelay": 0.1,
  "restDuration": 0.6,
  "cell": 20
};

class HomePage extends viewportBridge(Logic) {
  static defaultProps = DEFAULTS;
  render() {
    const v = this.renderVals();
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        {" "}{" "}{" "}<div data-hp-root={"1"} style={{position: "fixed", inset: "0", overflow: "hidden", background: "#2A2F33", color: "#1D344A", fontFamily: "'Public Sans', system-ui, sans-serif"}}>{" "}<div style={{position: "absolute", left: "0", top: "0", bottom: "0", width: v.vwPx, overflow: "hidden", background: "#D9D9D2", transition: "width 0.4s cubic-bezier(0.22,1,0.36,1)"}}>{" "}<svg width={"0"} height={"0"} aria-hidden={"true"} style={{position: "absolute"}}>{" "}<filter id={"hp-goo-0"} x={"-10%"} y={"-30%"} width={"120%"} height={"160%"}>{" "}<feGaussianBlur ref={v.setBlur0} in={"SourceGraphic"} stdDeviation={"14"} result={"b"} />{" "}<feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"} />{" "}</filter>{" "}<filter id={"hp-goo-1"} x={"-10%"} y={"-30%"} width={"120%"} height={"160%"}>{" "}<feGaussianBlur ref={v.setBlur1} in={"SourceGraphic"} stdDeviation={"14"} result={"b"} />{" "}<feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"} />{" "}</filter>{" "}<filter id={"hp-goo-2"} x={"-10%"} y={"-30%"} width={"120%"} height={"160%"}>{" "}<feGaussianBlur ref={v.setBlur2} in={"SourceGraphic"} stdDeviation={"14"} result={"b"} />{" "}<feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"} />{" "}</filter>{" "}<filter id={"yi-goo-0"} x={"-10%"} y={"-30%"} width={"120%"} height={"160%"}>{" "}<feGaussianBlur ref={v.setYiBlur0} in={"SourceGraphic"} stdDeviation={"0"} result={"b"} />{" "}<feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"} />{" "}</filter>{" "}<filter id={"yi-goo-1"} x={"-10%"} y={"-30%"} width={"120%"} height={"160%"}>{" "}<feGaussianBlur ref={v.setYiBlur1} in={"SourceGraphic"} stdDeviation={"0"} result={"b"} />{" "}<feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"} />{" "}</filter>{" "}<filter id={"hp-goo-img"} x={"-20%"} y={"-20%"} width={"140%"} height={"140%"}>{" "}<feGaussianBlur in={"SourceGraphic"} stdDeviation={"4"} result={"b"} />{" "}<feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"} />{" "}</filter>{" "}<filter id={"hp-sg-0"} x={"-10%"} y={"-40%"} width={"120%"} height={"180%"}><feGaussianBlur in={"SourceGraphic"} stdDeviation={"0"} result={"b"} /><feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"} /></filter>{" "}<filter id={"hp-sg-1"} x={"-10%"} y={"-40%"} width={"120%"} height={"180%"}><feGaussianBlur in={"SourceGraphic"} stdDeviation={"0"} result={"b"} /><feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"} /></filter>{" "}<filter id={"hp-sg-2"} x={"-10%"} y={"-40%"} width={"120%"} height={"180%"}><feGaussianBlur in={"SourceGraphic"} stdDeviation={"0"} result={"b"} /><feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"} /></filter>{" "}<filter id={"hp-sg-3"} x={"-10%"} y={"-40%"} width={"120%"} height={"180%"}><feGaussianBlur in={"SourceGraphic"} stdDeviation={"0"} result={"b"} /><feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"} /></filter>{" "}<filter id={"hp-sg-4"} x={"-10%"} y={"-40%"} width={"120%"} height={"180%"}><feGaussianBlur in={"SourceGraphic"} stdDeviation={"0"} result={"b"} /><feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"} /></filter>{" "}<filter id={"hp-sg-5"} x={"-10%"} y={"-40%"} width={"120%"} height={"180%"}><feGaussianBlur in={"SourceGraphic"} stdDeviation={"0"} result={"b"} /><feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"} /></filter>{" "}<filter id={"hp-sg-6"} x={"-10%"} y={"-40%"} width={"120%"} height={"180%"}><feGaussianBlur in={"SourceGraphic"} stdDeviation={"0"} result={"b"} /><feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"} /></filter>{" "}<filter id={"hp-sg-7"} x={"-10%"} y={"-40%"} width={"120%"} height={"180%"}><feGaussianBlur in={"SourceGraphic"} stdDeviation={"0"} result={"b"} /><feColorMatrix in={"b"} mode={"matrix"} values={"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"} /></filter>{" "}<filter id={"hp-flare"} x={"0"} y={"0"} width={"100%"} height={"100%"} primitiveUnits={"userSpaceOnUse"} colorInterpolationFilters={"sRGB"}>{" "}<feImage ref={v.setFlareImg} x={"0"} y={"0"} width={"1440"} height={"900"} preserveAspectRatio={"none"} result={"m"} />{" "}<feComponentTransfer in={"m"} result={"m2"}><feFuncR ref={v.setFlareFunc} type={"linear"} slope={"1"} intercept={"0"} /></feComponentTransfer>{" "}<feDisplacementMap in={"SourceGraphic"} in2={"m2"} scale={"510"} xChannelSelector={"R"} yChannelSelector={"B"} result={"d"} />{" "}<feOffset in={"d"} dx={"1"} dy={"1"} result={"o"} />{" "}<feImage ref={v.setFlareTopImg} x={"0"} y={"0"} width={"1440"} height={"900"} preserveAspectRatio={"none"} result={"mt"} />{" "}<feDisplacementMap ref={v.setFlareTopDisp} in={"o"} in2={"mt"} scale={"0"} xChannelSelector={"R"} yChannelSelector={"B"} result={"dt"} />{" "}<feOffset ref={v.setFlareTopOff} in={"dt"} dx={"0"} dy={"0"} />{" "}</filter>{" "}</svg>{" "}<div aria-hidden={"true"} style={{position: "absolute", inset: "0", pointerEvents: "none", opacity: "0.7", mixBlendMode: "multiply", backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"}}></div>{" "}<div style={{position: "absolute", inset: "0", filter: v.pageFlare}}>{" "}<canvas ref={v.setGL} width={"1440"} height={"900"} aria-hidden={"true"} style={{position: "absolute", left: "0", top: "0", width: "100vw", height: "100vh", pointerEvents: "none"}}></canvas>{" "}<div className={"hp-scroll"} ref={v.setScroller} onScroll={v.onScroll} style={{position: "absolute", inset: "0", overflowY: "auto"}}>{" "}<div aria-hidden={"true"} style={{height: "72px"}}></div>{" "}<main style={{width: v.colW, margin: "0 auto"}}>{" "}<section ref={v.refIntro} aria-labelledby={"hp-title"} style={{paddingTop: "134px", height: v.introH, boxSizing: "border-box"}}>{" "}<h1 id={"hp-title"} aria-label={"Shipping outcomes from thoughtfully crafted products and systems"} style={{margin: "0", maxWidth: "760px", fontWeight: "400", fontSize: "72px", lineHeight: "0.98", letterSpacing: "-0.035em"}}><span style={{display: "block", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em"}}><span ref={v.setLine0} style={{display: "inline-block", transform: "translateY(110%)", willChange: "transform", filter: v.goo0}}>{"Shipping outcomes"}</span></span><span style={{display: "block", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em"}}><span ref={v.setLine1} style={{display: "inline-block", transform: "translateY(110%)", willChange: "transform", filter: v.goo1}}>{"from "}<em style={{fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: v.accentW}}>{"thoughtfully crafted"}</em></span></span><span style={{display: "block", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em"}}><span ref={v.setLine2} style={{display: "inline-block", transform: "translateY(110%)", willChange: "transform", filter: v.goo2}}>{"products and systems"}</span></span></h1>{" "}<div style={{display: "flex", flexDirection: v.logoDir, alignItems: v.logoAlign, gap: v.logoGap, marginTop: "63px"}}>{" "}<div style={{display: "flex", gap: "76px", flex: "none", fontSize: "13px", lineHeight: "20px"}}>{" "}<div>{" "}<p style={{margin: "0", color: "rgba(29,52,74,0.55)"}}><span data-sl={"info"} style={{display: "block", position: "relative", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em", opacity: v.secO}}><span data-si={"1"} style={{display: "inline-block"}}><span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"C"} style={{display: "inline-block", whiteSpace: "pre"}}>{"C"}</span><span data-c={"1"} data-ch={"u"} style={{display: "inline-block", whiteSpace: "pre"}}>{"u"}</span><span data-c={"1"} data-ch={"r"} style={{display: "inline-block", whiteSpace: "pre"}}>{"r"}</span><span data-c={"1"} data-ch={"r"} style={{display: "inline-block", whiteSpace: "pre"}}>{"r"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span><span data-c={"1"} data-ch={"t"} style={{display: "inline-block", whiteSpace: "pre"}}>{"t"}</span><span data-c={"1"} data-ch={"l"} style={{display: "inline-block", whiteSpace: "pre"}}>{"l"}</span><span data-c={"1"} data-ch={"y"} style={{display: "inline-block", whiteSpace: "pre"}}>{"y"}</span></span></span><span data-bar={"1"} aria-hidden={"true"} style={{position: "absolute", left: "0", top: "0", bottom: "0.12em", width: "100%", background: "currentColor", transform: "scaleX(0)", pointerEvents: "none"}}></span></span></p>{" "}<p style={{margin: "4px 0 0"}}><span data-sl={"info"} style={{display: "block", position: "relative", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em", opacity: v.secO}}><span data-si={"1"} style={{display: "inline-flex", alignItems: "center", gap: "4px"}}><span aria-hidden={"true"} style={{display: "inline-grid", placeItems: "center", width: "16px", height: "16px", borderRadius: "3px", background: "#1D344A", color: "#E9E9E4", fontSize: "10px"}}>{"\u25c6"}</span><span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"A"} style={{display: "inline-block", whiteSpace: "pre"}}>{"A"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span><span data-c={"1"} data-ch={"c"} style={{display: "inline-block", whiteSpace: "pre"}}>{"c"}</span><span data-c={"1"} data-ch={"h"} style={{display: "inline-block", whiteSpace: "pre"}}>{"h"}</span><span data-c={"1"} data-ch={"o"} style={{display: "inline-block", whiteSpace: "pre"}}>{"o"}</span><span data-c={"1"} data-ch={"r"} style={{display: "inline-block", whiteSpace: "pre"}}>{"r"}</span><span data-c={"1"} data-ch={"a"} style={{display: "inline-block", whiteSpace: "pre"}}>{"a"}</span><span data-c={"1"} data-ch={"g"} style={{display: "inline-block", whiteSpace: "pre"}}>{"g"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span></span>{" "}<span style={{color: "rgba(29,52,74,0.55)"}}><span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"i"} style={{display: "inline-block", whiteSpace: "pre"}}>{"i"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"N"} style={{display: "inline-block", whiteSpace: "pre"}}>{"N"}</span><span data-c={"1"} data-ch={"Y"} style={{display: "inline-block", whiteSpace: "pre"}}>{"Y"}</span><span data-c={"1"} data-ch={"C"} style={{display: "inline-block", whiteSpace: "pre"}}>{"C"}</span></span></span></span><span data-bar={"1"} aria-hidden={"true"} style={{position: "absolute", left: "0", top: "0", bottom: "0.12em", width: "100%", background: "currentColor", transform: "scaleX(0)", pointerEvents: "none"}}></span></span></p>{" "}</div>{" "}<div style={{maxWidth: "220px"}}>{" "}<p style={{margin: "0", color: "rgba(29,52,74,0.55)"}}><span data-sl={"info"} style={{display: "block", position: "relative", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em", opacity: v.secO}}><span data-si={"1"} style={{display: "inline-block"}}><span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"D"} style={{display: "inline-block", whiteSpace: "pre"}}>{"D"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span><span data-c={"1"} data-ch={"s"} style={{display: "inline-block", whiteSpace: "pre"}}>{"s"}</span><span data-c={"1"} data-ch={"i"} style={{display: "inline-block", whiteSpace: "pre"}}>{"i"}</span><span data-c={"1"} data-ch={"g"} style={{display: "inline-block", whiteSpace: "pre"}}>{"g"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"L"} style={{display: "inline-block", whiteSpace: "pre"}}>{"L"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span><span data-c={"1"} data-ch={"a"} style={{display: "inline-block", whiteSpace: "pre"}}>{"a"}</span><span data-c={"1"} data-ch={"d"} style={{display: "inline-block", whiteSpace: "pre"}}>{"d"}</span></span></span><span data-bar={"1"} aria-hidden={"true"} style={{position: "absolute", left: "0", top: "0", bottom: "0.12em", width: "100%", background: "currentColor", transform: "scaleX(0)", pointerEvents: "none"}}></span></span></p>{" "}<p style={{margin: "4px 0 0"}}><span data-sl={"info"} style={{display: "block", position: "relative", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em", opacity: v.secO}}><span data-si={"1"} style={{display: "inline-block"}}><span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"f"} style={{display: "inline-block", whiteSpace: "pre"}}>{"f"}</span><span data-c={"1"} data-ch={"o"} style={{display: "inline-block", whiteSpace: "pre"}}>{"o"}</span><span data-c={"1"} data-ch={"r"} style={{display: "inline-block", whiteSpace: "pre"}}>{"r"}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"p"} style={{display: "inline-block", whiteSpace: "pre"}}>{"p"}</span><span data-c={"1"} data-ch={"a"} style={{display: "inline-block", whiteSpace: "pre"}}>{"a"}</span><span data-c={"1"} data-ch={"y"} style={{display: "inline-block", whiteSpace: "pre"}}>{"y"}</span><span data-c={"1"} data-ch={"m"} style={{display: "inline-block", whiteSpace: "pre"}}>{"m"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span><span data-c={"1"} data-ch={"t"} style={{display: "inline-block", whiteSpace: "pre"}}>{"t"}</span><span data-c={"1"} data-ch={"s"} style={{display: "inline-block", whiteSpace: "pre"}}>{"s"}</span><span data-c={"1"} data-ch={","} style={{display: "inline-block", whiteSpace: "pre"}}>{","}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"s"} style={{display: "inline-block", whiteSpace: "pre"}}>{"s"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span><span data-c={"1"} data-ch={"t"} style={{display: "inline-block", whiteSpace: "pre"}}>{"t"}</span><span data-c={"1"} data-ch={"t"} style={{display: "inline-block", whiteSpace: "pre"}}>{"t"}</span><span data-c={"1"} data-ch={"l"} style={{display: "inline-block", whiteSpace: "pre"}}>{"l"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span><span data-c={"1"} data-ch={"m"} style={{display: "inline-block", whiteSpace: "pre"}}>{"m"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span><span data-c={"1"} data-ch={"t"} style={{display: "inline-block", whiteSpace: "pre"}}>{"t"}</span><span data-c={"1"} data-ch={"s"} style={{display: "inline-block", whiteSpace: "pre"}}>{"s"}</span><span data-c={"1"} data-ch={","} style={{display: "inline-block", whiteSpace: "pre"}}>{","}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"B"} style={{display: "inline-block", whiteSpace: "pre"}}>{"B"}</span><span data-c={"1"} data-ch={"2"} style={{display: "inline-block", whiteSpace: "pre"}}>{"2"}</span><span data-c={"1"} data-ch={"B"} style={{display: "inline-block", whiteSpace: "pre"}}>{"B"}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"p"} style={{display: "inline-block", whiteSpace: "pre"}}>{"p"}</span><span data-c={"1"} data-ch={"a"} style={{display: "inline-block", whiteSpace: "pre"}}>{"a"}</span><span data-c={"1"} data-ch={"y"} style={{display: "inline-block", whiteSpace: "pre"}}>{"y"}</span><span data-c={"1"} data-ch={"o"} style={{display: "inline-block", whiteSpace: "pre"}}>{"o"}</span><span data-c={"1"} data-ch={"u"} style={{display: "inline-block", whiteSpace: "pre"}}>{"u"}</span><span data-c={"1"} data-ch={"t"} style={{display: "inline-block", whiteSpace: "pre"}}>{"t"}</span><span data-c={"1"} data-ch={"s"} style={{display: "inline-block", whiteSpace: "pre"}}>{"s"}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"a"} style={{display: "inline-block", whiteSpace: "pre"}}>{"a"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span><span data-c={"1"} data-ch={"d"} style={{display: "inline-block", whiteSpace: "pre"}}>{"d"}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"a"} style={{display: "inline-block", whiteSpace: "pre"}}>{"a"}</span><span data-c={"1"} data-ch={"g"} style={{display: "inline-block", whiteSpace: "pre"}}>{"g"}</span><span data-c={"1"} data-ch={"e"} style={{display: "inline-block", whiteSpace: "pre"}}>{"e"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span><span data-c={"1"} data-ch={"t"} style={{display: "inline-block", whiteSpace: "pre"}}>{"t"}</span><span data-c={"1"} data-ch={"i"} style={{display: "inline-block", whiteSpace: "pre"}}>{"i"}</span><span data-c={"1"} data-ch={"c"} style={{display: "inline-block", whiteSpace: "pre"}}>{"c"}</span></span>{" "}<span data-w={"1"} style={{display: "inline-block"}}><span data-c={"1"} data-ch={"b"} style={{display: "inline-block", whiteSpace: "pre"}}>{"b"}</span><span data-c={"1"} data-ch={"a"} style={{display: "inline-block", whiteSpace: "pre"}}>{"a"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span><span data-c={"1"} data-ch={"k"} style={{display: "inline-block", whiteSpace: "pre"}}>{"k"}</span><span data-c={"1"} data-ch={"i"} style={{display: "inline-block", whiteSpace: "pre"}}>{"i"}</span><span data-c={"1"} data-ch={"n"} style={{display: "inline-block", whiteSpace: "pre"}}>{"n"}</span><span data-c={"1"} data-ch={"g"} style={{display: "inline-block", whiteSpace: "pre"}}>{"g"}</span><span data-c={"1"} data-ch={"."} style={{display: "inline-block", whiteSpace: "pre"}}>{"."}</span></span></span><span data-bar={"1"} aria-hidden={"true"} style={{position: "absolute", left: "0", top: "0", bottom: "0.12em", width: "100%", background: "currentColor", transform: "scaleX(0)", pointerEvents: "none"}}></span></span></p>{" "}</div>{" "}</div>{" "}<div ref={v.setLogoWall} role={"list"} aria-label={"Companies I\u2019ve worked with"} style={{flex: "1", minWidth: "0", opacity: v.secO, transition: "opacity 0.6s linear"}}></div>{" "}</div>{" "}</section>{" "}</main>{" "}<section ref={v.refWork} aria-label={"Work"} style={{position: "relative", padding: "72px 0 200px 0", color: "#1D344A", fontFamily: "'Public Sans', system-ui, sans-serif"}}>{" "}<div ref={v.setWorkList} style={{display: "flex", flexDirection: "column", gap: v.rowGap}}>{" "}{(v.projects || []).map((p, p__i) => (<React.Fragment key={p__i}>{" "}<article ref={p.setRow} data-id={p.id} aria-label={p.company} style={{display: "flex", flexDirection: "column", gap: "8px"}}>{" "}<div className={"hp-strip"} data-strip={"1"} data-pad={"1"} tabIndex={"0"} aria-label={p.stripLabel} onPointerDown={p.down} onPointerMove={p.move} onPointerUp={p.up} onPointerCancel={p.up} onPointerLeave={p.leave} onScroll={v.stripScroll} style={{display: "flex", gap: "8px", overflowX: "auto", paddingLeft: v.rowPad, scrollPaddingLeft: v.rowPad, cursor: p.cursor, userSelect: "none", touchAction: "pan-y", opacity: p.stripO, filter: p.stripF, transform: p.stripY, transition: "opacity 0.6s ease-out, filter 0.6s ease-out, transform 0.6s ease-out"}}>{" "}{(p.tiles || []).map((t, t__i) => (<React.Fragment key={t__i}>{" "}<div style={{flex: "none", width: t.w, height: p.rowH, display: "flex", flexDirection: "column", gap: "8px"}}>{" "}{(t.items || []).map((m, m__i) => (<React.Fragment key={m__i}>{" "}<a href={p.href} draggable={"false"} tabIndex={"-1"} aria-disabled={p.noLink} onClick={v.guardClick} data-media={"1"} data-label={m.ph} style={{display: "block", flex: "1", minHeight: "0", position: "relative", overflow: "hidden", background: p.tileBg, pointerEvents: p.linkPE, textDecoration: "none"}}>{" "}<img src={m.img} alt={m.alt} draggable={"false"} onLoad={v.imgLoaded} style={{display: m.imgDisplay, width: "100%", height: "100%", objectFit: "cover", opacity: p.mediaO}} />{" "}<video src={m.video} poster={m.poster} aria-label={m.alt} muted loop autoPlay playsInline preload={"auto"} onLoadedData={v.imgLoaded} style={{display: m.videoDisplay, width: "100%", height: "100%", objectFit: "cover", opacity: p.mediaO}}></video>{" "}<canvas data-rv={"1"} aria-hidden={"true"} style={{position: "absolute", inset: "0", width: "100%", height: "100%", display: p.rvDisplay, pointerEvents: "none"}}></canvas>{" "}<span style={{display: m.phDisplay, position: "absolute", left: "12px", bottom: "10px", fontFamily: "'Public Sans', system-ui, sans-serif", fontSize: "11px", letterSpacing: "0.04em", textTransform: "uppercase", color: "rgba(29,52,74,0.55)", opacity: p.mediaO}}>{m.ph}</span>{" "}</a>{" "}</React.Fragment>))}{" "}</div>{" "}</React.Fragment>))}{" "}</div>{" "}<div style={{paddingLeft: v.rowPad, opacity: p.revO, filter: p.revF, transform: p.revY, transition: "opacity 0.6s ease-out 0.08s, filter 0.6s ease-out 0.08s, transform 0.6s ease-out 0.08s"}}>{" "}<p style={{margin: "0", fontSize: "16px", lineHeight: "1.4"}}><a href={p.href} tabIndex={p.tab} aria-disabled={p.noLink} style={{color: "#1D344A", textDecoration: "none", pointerEvents: p.linkPE}}><strong style={{fontWeight: "600"}}>{p.company}</strong></a><span style={{fontWeight: "300"}}>{" | "}{p.highlight}</span></p>{" "}<p style={{display: p.chipDisplay, width: "fit-content", margin: "6px 0 0", padding: "3px 7px", fontSize: "11px", color: "#F8651B", background: "rgba(248,101,27,0.10)"}}>{"Full case study coming soon"}</p>{" "}<p style={{margin: "4px 0 0", fontSize: "12px", fontWeight: "300", color: "rgba(29,52,74,0.6)"}}>{p.date}</p>{" "}</div>{" "}</article>{" "}</React.Fragment>))}{" "}</div>{" "}</section>{" "}<section ref={v.refStage} aria-label={"You're in, then the footer"} style={{height: "2700px", position: "relative", zIndex: "2", marginTop: v.yiMargin}}>{" "}<div ref={v.setYiLayer} style={{position: "sticky", top: "0", height: "100vh", overflow: "hidden"}}>{" "}<footer style={{position: "absolute", inset: "0", background: "#E9E9E4", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "96px 48px 32px", boxSizing: "border-box"}}>{" "}<img src={"/images/footer-hand-angled.png"} alt={""} style={{position: "absolute", right: "-40px", top: "40px", width: "760px", height: "494px"}} />{" "}<div style={{position: "relative", display: "flex", flexDirection: "column", gap: "32px", maxWidth: "720px"}}>{" "}<p style={{margin: "0", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"WHAT\u2019S NEXT"}</p>{" "}<h2 style={{margin: "0", fontWeight: "300", fontSize: "88px", lineHeight: "1", letterSpacing: "-0.035em"}}>{"Time to"}<br /><em style={{fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300"}}>{"collaborate"}</em>{" & "}<em style={{fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300"}}>{"ship"}</em></h2>{" "}<div style={{display: "flex", gap: "12px"}}>{" "}<a href={"https://calendar.app.google/NuNooSQ9YXjBcWNTA"} style={{padding: "14px 22px", borderRadius: "8px", background: "#1D344A", color: "#FFFFFF", fontSize: "16px", fontWeight: "600", textDecoration: "none"}}>{"Book a call"}</a>{" "}<a href={"mailto:domingodisenyo@gmail.com"} style={{padding: "13px 21px", borderRadius: "8px", border: "1px solid #1D344A", fontSize: "16px", fontWeight: "600", textDecoration: "none"}}>{"Send an email"}</a>{" "}</div>{" "}</div>{" "}<div style={{position: "relative", display: "flex", flexDirection: "column", gap: "40px"}}>{" "}<nav aria-label={"Footer"} style={{display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "24px"}}>{" "}<div style={{display: "flex", flexDirection: "column", gap: "6px"}}>{" "}<p style={{margin: "0", display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600", letterSpacing: "0.06em"}}><span style={{display: "inline-flex", gap: "2px"}} aria-hidden={"true"}><span style={{width: "8px", height: "14px", background: "#F8651B", borderRadius: "2px"}}></span><span style={{width: "8px", height: "14px", background: "#F8651B", borderRadius: "2px"}}></span></span>{"JOFO DOMINGO"}</p>{" "}<p style={{margin: "0", fontSize: "14px", lineHeight: "1.5", color: "rgba(29,52,74,0.6)"}}>{"Staff product designer"}<br />{"Brooklyn \u00b7 12:30 PM"}</p>{" "}</div>{" "}<div style={{display: "flex", flexDirection: "column", gap: "6px"}}>{" "}<p style={{margin: "0 0 6px", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"REACH ME"}</p>{" "}<a href={"mailto:domingodisenyo@gmail.com"} style={{fontSize: "18px", textDecoration: "none"}}>{"domingodisenyo@gmail.com"}</a>{" "}<a href={"https://calendar.app.google/NuNooSQ9YXjBcWNTA"} style={{fontSize: "18px", textDecoration: "none"}}>{"Calendar"}</a>{" "}<a href={"https://www.linkedin.com/in/domingojose/"} style={{fontSize: "18px", textDecoration: "none"}}>{"/in/domingojose/"}</a>{" "}</div>{" "}<div style={{display: "flex", flexDirection: "column", gap: "6px"}}>{" "}<p style={{margin: "0 0 6px", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"NAVIGATE TO"}</p>{" "}<a href={"/"} style={{fontSize: "18px", textDecoration: "none"}}>{"Home"}</a>{" "}<a href={"/about"} style={{fontSize: "18px", textDecoration: "none"}}>{"My story"}</a>{" "}<p style={{margin: "0", fontSize: "18px", color: "rgba(29,52,74,0.45)"}}>{"Reading "}<small style={{fontSize: "10px", letterSpacing: "0.06em"}}>{"COMING SOON"}</small></p>{" "}</div>{" "}<div style={{display: "flex", flexDirection: "column", gap: "6px"}}>{" "}<p style={{margin: "0 0 6px", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"PROJECTS"}</p>{" "}<span  style={{fontSize: "18px", textDecoration: "none"}}>{"Anchorage Digital"}</span>{" "}<span  style={{fontSize: "18px", textDecoration: "none"}}>{"Chipp.ai"}</span>{" "}<span  style={{fontSize: "18px", textDecoration: "none"}}>{"ElevenLabs"}</span>{" "}</div>{" "}</nav>{" "}<div aria-hidden={"true"} style={{display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontFamily: "var(--font-gelica), Georgia, serif", fontStyle: "italic", fontWeight: "900", fontSize: "120px", lineHeight: "0.85", letterSpacing: "-0.03em", color: "#F8651B"}}><span>{"HUMAN"}</span><span>{"SLOP"}</span></div>{" "}<div style={{display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(29,52,74,0.15)", paddingTop: "16px", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{" "}<span>{"\u00a9 2026 JOFO DOMINGO"}</span>{" "}<button type={"button"} onClick={v.toTop} style={{all: "unset", cursor: "pointer"}}>{"BACK TO TOP \u2191"}</button>{" "}</div>{" "}</div>{" "}</footer>{" "}<section ref={v.setYiSec} aria-label={"You're in, calloused hands"} style={{position: "absolute", inset: "0", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: "#D9D9D2", textAlign: "center", WebkitMaskSize: "100% 100%", maskSize: "100% 100%", pointerEvents: v.topEvents}}>{" "}<div aria-hidden={"true"} style={{position: "absolute", inset: "0", pointerEvents: "none", opacity: "0.7", mixBlendMode: "multiply", backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"}}></div>{" "}<h2 style={{position: "relative", margin: "0", display: "flex", flexDirection: "column", alignItems: "center", color: v.yiColor, WebkitTextFillColor: v.yiFill, backgroundImage: v.yiBg, backgroundRepeat: "no-repeat", WebkitBackgroundClip: "text", backgroundClip: "text", opacity: v.wordsO, transform: `translateY(${v.wordsY})`}}><span style={{display: "block", overflow: "hidden", padding: "0 0.1em 0.14em", marginBottom: "-0.14em"}}><span ref={v.setYi0} style={{display: "inline-block", fontWeight: "400", fontSize: "96px", lineHeight: "1.05", letterSpacing: "-0.02em", filter: v.yiGoo0}}>{"You\u2019re in"}</span></span><span style={{display: "block", overflow: "hidden", padding: "0 0.1em 0.14em", marginBottom: "-0.14em"}}><span ref={v.setYi1} style={{display: "inline-block", fontFamily: "var(--font-gelica), Georgia, serif", fontStyle: "italic", fontWeight: "300", fontSize: "128px", lineHeight: "1.05", letterSpacing: "-0.02em", filter: v.yiGoo1}}>{"calloused hands"}</span></span></h2>{" "}</section>{" "}</div>{" "}</section>{" "}</div>{" "}</div>{" "}<div aria-hidden={"true"} style={{position: "absolute", left: "-60px", right: "-60px", bottom: "-60px", paddingBottom: "60px", boxSizing: "content-box", height: v.stripH, pointerEvents: "none", zIndex: "1", opacity: v.stripO}}>{" "}{(v.blurLayers || []).map((b, b__i) => (<React.Fragment key={b__i}>{" "}<div style={{position: "absolute", inset: "0", backdropFilter: `blur(${b.blur})`, WebkitBackdropFilter: `blur(${b.blur})`, WebkitMaskImage: b.mask, maskImage: b.mask}}></div>{" "}</React.Fragment>))}{" "}</div>{" "}<div ref={v.setTopStrip} aria-hidden={"true"} style={{position: "absolute", left: "-60px", right: "-60px", top: "-60px", paddingTop: "60px", boxSizing: "content-box", height: v.stripH, pointerEvents: "none", zIndex: "1", opacity: "0"}}>{" "}{(v.blurLayersTop || []).map((b, b__i) => (<React.Fragment key={b__i}>{" "}<div style={{position: "absolute", inset: "0", backdropFilter: `blur(${b.blur})`, WebkitBackdropFilter: `blur(${b.blur})`, WebkitMaskImage: b.mask, maskImage: b.mask}}></div>{" "}</React.Fragment>))}{" "}</div>{" "}<canvas ref={v.setCanvas} width={"1440"} height={"900"} aria-hidden={"true"} style={{display: "none"}}></canvas>{" "}<div ref={v.setCursorLabel} aria-hidden={"true"} style={{position: "absolute", left: "0", top: "0", zIndex: "6", pointerEvents: "none", padding: "4px 8px", fontSize: "11px", lineHeight: "14px", color: "#FFFFFF", background: "rgba(248,101,27,0.85)", opacity: "0", transition: "opacity 0.15s linear", whiteSpace: "nowrap"}}></div>{" "}<header ref={v.setHdr} style={{position: "absolute", top: "0", left: "0", right: "0", zIndex: "5", display: "flex", justifyContent: "space-between", alignItems: "center", height: "72px", padding: "0 32px", opacity: v.inO, transition: `transform 0.3s linear, opacity ${v.rd} linear 0s`}}>{" "}<a href={"/"} aria-label={"Jofo Domingo, home"} style={{display: "inline-flex", gap: "3px", textDecoration: "none"}}><span style={{width: "14px", height: "14px", background: "#F8651B", borderRadius: "2px"}}></span><span style={{width: "14px", height: "14px", background: "#F8651B", borderRadius: "2px"}}></span></a>{" "}<p style={{margin: "0", display: "flex", alignItems: "center", gap: "12px", fontSize: "13px", letterSpacing: "0.04em"}}><span style={{color: "rgba(29,52,74,0.55)"}}>{"BK, NY \u00b7 "}{v.bkTime}</span><a href={"https://calendar.app.google/NuNooSQ9YXjBcWNTA"} style={{textDecoration: "none", fontWeight: "600"}}>{"[LET\u2019S CHAT \u2192]"}</a></p>{" "}</header>{" "}<nav aria-label={"Site"} onMouseEnter={v.hoverOn} onMouseLeave={v.hoverOff} style={{position: "absolute", left: "32px", top: "206px", zIndex: "4", mixBlendMode: "difference", display: "flex", flexDirection: "column", padding: "0 24px 12px 0", opacity: v.navO, transition: "opacity 0.3s linear"}}>{" "}{(v.tops || []).map((t, t__i) => (<React.Fragment key={t__i}>{" "}<div style={{display: "flex", flexDirection: "column"}}>{" "}<button type={"button"} className={"hp-top"} onClick={t.go} style={{all: "unset", cursor: "pointer", fontSize: "12px", lineHeight: "24px", display: "block", color: t.color, transition: "color 0.2s linear"}} aria-label={t.label}><span data-sl={"nav"} style={{display: "block", position: "relative", overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em", opacity: v.secO}}><span data-si={"1"} style={{display: "inline-block"}}>{(t.chars || []).map((c, c__i) => (<React.Fragment key={c__i}><span data-c={"1"} data-ch={c.ch} style={{display: "inline-block", whiteSpace: "pre"}}>{c.ch}</span></React.Fragment>))}</span><span data-bar={"1"} aria-hidden={"true"} style={{position: "absolute", left: "0", top: "0", bottom: "0.12em", width: "100%", background: "currentColor", transform: "scaleX(0)", pointerEvents: "none"}}></span></span></button>{" "}<div style={{overflow: "hidden", maxHeight: t.subH, paddingLeft: v.subIndent, transition: "max-height 0.3s linear, padding-left 0.3s linear"}}>{" "}{(t.subs || []).map((s, s__i) => (<React.Fragment key={s__i}>{" "}<a className={"hp-top"} href={s.href} style={{display: "block", fontSize: "12px", lineHeight: "24px", textDecoration: "none", color: "rgba(255,255,255,0.6)", opacity: s.o, transform: s.x, transition: `opacity 0.3s linear ${s.delay}, transform 0.3s linear ${s.delay}`}}>{s.label}</a>{" "}</React.Fragment>))}{" "}</div>{" "}</div>{" "}</React.Fragment>))}{" "}</nav>{" "}</div>{" "}{" "}</div>{" "}{" "}
      </>
    );
  }
}

export default HomePage as unknown as React.ComponentType;
