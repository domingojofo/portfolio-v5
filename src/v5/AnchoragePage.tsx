// @ts-nocheck
"use client";
// Generated from the jofo.design canvas artboard port-Nav-Prototype.dc.html by tools/canvas-port/dc2tsx.py.
// The template and logic are kept as the canvas had them, so the canvas and the site stay in step.
import React from "react";
import { viewportBridge } from "./viewport";

const CSS = "\n\nbody{margin:0;background:#D9D9D2}\na{color:#1D344A}a:hover{color:#F8651B}\n.ln-item:hover .ln-label{color:#1D344A!important}\n.ln-item:hover .ln-tick{background:rgba(29,52,74,0.6)!important}\n.ln-item:hover .ln-tick.idle{width:18px!important}\n.ln-top:hover{color:#1D344A!important}\n";


class Logic extends React.Component<any, any> {
  constructor(props) {
    super(props);
    this.state = { active: 'intro', progress: 0, hover: false, vw: 1440, guides: false };
    this.secs = {};
  }
  componentDidMount() { this.clock = setInterval(() => this.setState({ tick: Date.now() }), 15000); setTimeout(() => this.gtInit(), 0); }
  componentWillUnmount() { clearInterval(this.clock); this.gtStop(); }
  bkTime() { if (!this.state.mounted) return ''; try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(new Date()); } catch (e) { return ''; } }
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
    const top = sc.scrollTop + 300;
    const order = ['intro', 'impact', 'problem', 'design'];
    let active = 'intro', progress = 0;
    for (let i = 0; i < order.length; i++) {
      const el = this.secs[order[i]];
      if (el && el.offsetTop <= top) {
        active = order[i];
        const next = this.secs[order[i + 1]];
        const end = next ? next.offsetTop : sc.scrollHeight;
        progress = Math.max(0, Math.min(1, (top - el.offsetTop) / Math.max(1, end - el.offsetTop)));
      }
    }
    if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) progress = 1;
    if (active !== this.state.active || Math.abs(progress - this.state.progress) > 0.01) this.setState({ active, progress });
  }
  go(id) {
    const el = this.secs[id];
    if (this.scroller && el) this.scroller.scrollTo({ top: Math.max(0, el.offsetTop - 120), behavior: 'smooth' });
  }
  num(k, d) { const v = Number(this.props[k]); return Number.isFinite(v) ? v : d; }
  // Bottom flare, same maths as the home page: in the bottom zone, sample x at 0.5 + (u - 0.5) / s, s = 1 + amount * k^2
  flareMap() {
    const a = this.num('flareAmount', 0.3), z = Math.max(0.01, this.num('flareZone', 0.14));
    const key = a + '|' + z;
    if (!this.flareImg || key === this.flareKey) return;
    this.flareKey = key;
    const MW = 360, MH = 225, c = document.createElement('canvas');
    c.width = MW; c.height = MH;
    const g = c.getContext('2d'), im = g.createImageData(MW, MH);
    for (let j = 0; j < MH; j++) {
      const k = Math.max(0, Math.min(1, ((j + 0.5) / MH - (1 - z)) / z));
      const s = 1 + a * k * k;
      for (let i = 0; i < MW; i++) {
        const dx = ((i + 0.5) / MW - 0.5) * (1 / s - 1) * (this.state.vw || 1440), o = (j * MW + i) * 4;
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
  // ---- Section titles: the hero's goo morph (each line rises out of its mask while a goo blur settles), then the
  // rest of the section staggers in after it. Same timing as the home hero: 0.4s a line, next line 0.3s later, goo 22.
  gtInit() {
    const sc = this.scroller;
    if (!sc || this.gtOn) return;
    this.gtOn = true; this.gtObs = []; this.gtN = 0;
    const host = sc.parentElement;
    const NS = 'http://www.w3.org/2000/svg';
    this.gtSvg = document.createElementNS(NS, 'svg');
    this.gtSvg.setAttribute('width', '0'); this.gtSvg.setAttribute('height', '0');
    this.gtSvg.setAttribute('aria-hidden', 'true');
    this.gtSvg.style.position = 'absolute';
    host.appendChild(this.gtSvg);
    const titles = Array.from(sc.querySelectorAll('[data-gt]'));
    titles.forEach((t) => {
      t.style.opacity = '0';
      const fol = this.gtFollowers(t);
      t.gtFol = fol;
      fol.forEach((el) => { el.style.opacity = '0'; el.style.transform = 'translateY(16px)'; });
      if (t.hasAttribute('data-gt-load')) setTimeout(() => this.gtPlay(t), 250);
      else this.gtWatch(t, 0.35, () => this.gtPlay(t));
    });
  }
  gtWatch(el, threshold, fn) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { root: this.scroller, threshold });
    io.observe(el); this.gtObs.push(io);
  }
  gtStop() { (this.gtObs || []).forEach((o) => o.disconnect()); cancelAnimationFrame(this.gtRaf); }
  // what comes in after a title: [data-gf] marks inside its section, in page order
  gtFollowers(t) {
    const box = t.closest('[data-gs]') || t.closest('section') || t.parentElement;
    const gs = box.getAttribute('data-gs');
    const own = Array.from(box.querySelectorAll('[data-gf]')).filter((el) => (el.closest('[data-gs]') || el.closest('section')) === box);
    const named = gs ? Array.from(this.scroller.querySelectorAll('[data-gf="' + gs + '"]')) : [];
    return Array.from(new Set(own.concat(named))).sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
  }
  // words with their styling (em, serif spans), without any old reveal wrappers
  gtWords(t) {
    const out = [];
    const walk = (node, chain) => {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          n.nodeValue.split(/(\s+)/).forEach((w) => { if (w && !/^\s+$/.test(w)) out.push({ w, chain }); });
        } else if (n.nodeType === 1) {
          const skip = n.classList.contains('rv-w') || n.classList.contains('rv-in') || n.classList.contains('rv-scr') || n.classList.contains('gt-line') || n.classList.contains('gt-in') || n.classList.contains('gt-w');
          walk(n, skip ? chain : chain.concat([n]));
        }
      });
    };
    walk(t, []);
    return out;
  }
  gtHTML(words, wrap) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return words.map((x) => {
      let h = wrap ? '<span class="gt-w">' + esc(x.w) + '</span>' : esc(x.w);
      for (let i = x.chain.length - 1; i >= 0; i--) {
        const c = x.chain[i].cloneNode(false);
        c.removeAttribute('id'); c.removeAttribute('ref');
        h = c.outerHTML.replace(/<\/[a-z0-9-]+>$/i, '').replace(/^(<[^>]+>)[\s\S]*$/, '$1') + h + '</' + c.tagName.toLowerCase() + '>';
      }
      return h;
    }).join(' ');
  }
  gtPlay(t) {
    if (t.gtPlayed) return;
    t.gtPlayed = true;
    const words = this.gtWords(t);
    t.classList.remove('rv-pending');
    // find the lines: lay the words out plainly and group them by their top
    t.innerHTML = this.gtHTML(words, true);
    const tops = Array.from(t.querySelectorAll('.gt-w')).map((s) => s.offsetTop);
    const lines = [];
    words.forEach((x, i) => {
      if (!i || Math.abs(tops[i] - tops[i - 1]) > 2) lines.push([]);
      lines[lines.length - 1].push(x);
    });
    const g = this.num('gooAmount', 22), dur = this.num('lineDuration', 0.4) * 1000, gap = this.num('lineStagger', 0.3) * 1000;
    const NS = 'http://www.w3.org/2000/svg';
    const blurs = lines.map(() => {
      const id = 'gt-goo-' + (this.gtN++);
      const f = document.createElementNS(NS, 'filter');
      f.setAttribute('id', id); f.setAttribute('x', '-10%'); f.setAttribute('y', '-30%'); f.setAttribute('width', '120%'); f.setAttribute('height', '160%');
      const b = document.createElementNS(NS, 'feGaussianBlur');
      b.setAttribute('in', 'SourceGraphic'); b.setAttribute('stdDeviation', String(g)); b.setAttribute('result', 'b');
      const m = document.createElementNS(NS, 'feColorMatrix');
      m.setAttribute('in', 'b'); m.setAttribute('mode', 'matrix'); m.setAttribute('values', '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9');
      f.appendChild(b); f.appendChild(m); this.gtSvg.appendChild(f);
      return { id, f, b };
    });
    t.innerHTML = lines.map((ln, i) => '<span class="gt-line" style="display: block; overflow: hidden; padding-bottom: 0.12em; margin-bottom: -0.12em"><span class="gt-in" style="display: inline-block; transform: translateY(110%); will-change: transform; filter: url(#' + blurs[i].id + ')">' + this.gtHTML(ln, false) + '</span></span>').join('');
    t.style.opacity = '1';
    const ins = Array.from(t.querySelectorAll('.gt-in'));
    ins.forEach((el, i) => el.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: dur, delay: i * gap, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }));
    const t0 = performance.now(), total = (lines.length - 1) * gap + dur;
    const step = (now) => {
      const el = now - t0;
      blurs.forEach((b, i) => b.b.setAttribute('stdDeviation', String(g * (1 - Math.max(0, Math.min(1, (el - i * gap) / dur))))));
      if (el < total) requestAnimationFrame(step);
      else {
        // settle: plain text again (no masks or filters), so it reflows with the viewport switcher
        t.innerHTML = this.gtHTML(words, false);
        blurs.forEach((b) => b.f.remove());
      }
    };
    requestAnimationFrame(step);
    // the rest of the section comes in after the title has landed, one after another; anything still below the
    // fold waits until it scrolls in
    const fol = t.gtFol || [];
    setTimeout(() => {
      t.dataset.revealed = '';
      t.dispatchEvent(new Event('gt:done'));
      t.dispatchEvent(new Event('rv:done'));
      const at = performance.now();
      fol.forEach((el, i) => {
        const play = () => {
          const extra = Number(el.getAttribute('data-gf-delay')) || 0;
          const d = Math.max(0, at + i * 120 + extra - performance.now());
          setTimeout(() => el.dispatchEvent(new Event('gt:start')), d);
          const an = el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 600, delay: d, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
          an.finished.then(() => { el.style.opacity = ''; el.style.transform = ''; an.cancel(); }).catch(() => {});
        };
        this.gtWatch(el, 0.15, play);
      });
    }, Math.max(0, total - 120));
  }
  renderVals() {
    if (this.flareImg) setTimeout(() => { this.flareMap(); this.flareImg.setAttribute('width', String(this.state.vw)); if (this.flareTopImg) this.flareTopImg.setAttribute('width', String(this.state.vw)); }, 0);
    const order = ['impact', 'problem', 'design'];
    const labels = { impact: 'Impact', problem: 'Problem', design: 'Design' };
    const ai = order.indexOf(this.state.active);
    const h = this.state.hover;
    // reveal order top to bottom: Intro, Work, Anchorage, (ticks' labels), Chipp, Oamo, ElevenLabs, About
    const seq = [0, 1, 2, 7, 8, 9, 10];
    const delays = {};
    seq.forEach((n, i) => { delays['d' + i] = h ? (n * 30) + 'ms' : '0ms'; });
    const subs = order.map((id, i) => {
      const isActive = id === this.state.active;
      const past = ai > i;
      return {
      bkTime: this.bkTime(),
        label: labels[id],
        go: () => this.go(id),
        tickCls: isActive ? 'ln-tick' : 'ln-tick idle',
        tickW: isActive ? '28px' : '10px',
        tickBg: past ? 'rgba(29,52,74,0.5)' : 'rgba(29,52,74,0.2)',
        fill: isActive ? this.state.progress : 0,
        fillOpacity: isActive ? 1 : 0,
        font: isActive ? 'var(--font-gelica), Georgia, serif' : "'Public Sans', system-ui, sans-serif",
        italic: isActive ? 'italic' : 'normal',
        weight: isActive ? 600 : 400,
        color: isActive ? '#0F2132' : 'rgba(29,52,74,0.55)',
        delay: h ? ((3 + i) * 30 + 40) + 'ms' : '0ms'
      };
    });
    // Protected gutter: nav at its widest (~160px from the edge) + 24px gap = 184px, kept clear on both sides.
    const GUTTER = 184;
    const vw = this.state.vw;
    const col = Math.min(960, vw - GUTTER * 2);
    const wide = Math.min(1200, vw - GUTTER * 2);
    const widths = [1440, 1280, 1100, 1024].map((w) => ({
      label: w,
      pick: () => { this.setState({ vw: w }); setTimeout(() => this.measure(), 450); },
      bg: w === vw ? '#E9E9E4' : 'transparent',
      fg: w === vw ? '#0F2132' : '#E9E9E4'
    }));
    return {
      setFlareTopImg: (el) => { if (el && el !== this.flareTopImg) { this.flareTopImg = el; this.flareKey = ''; el.setAttribute('width', String(this.state.vw || 1440)); setTimeout(() => this.flareMap(), 0); } },
      setFlareTopDisp: (el) => { this.ftDisp = el; },
      setFlareTopOff: (el) => { this.ftOff = el; },
      setTopStrip: (el) => { this.ftStrip = el; if (el) setTimeout(() => this.flareTop(), 0); },
      _ft: (setTimeout(() => this.flareTop(), 0), ''),
      setFlareImg: (el) => { if (el && el !== this.flareImg) { this.flareImg = el; this.flareKey = ''; setTimeout(() => this.flareMap(), 0); } },
      pageFlare: this.num('flareAmount', 0.3) > 0 ? 'url(#np-flare)' : 'none',
      stripH: this.num('blurHeight', 120) + 'px',
      stripO: this.num('blurStrength', 40) > 0 ? 1 : 0,
      blurLayersTop: [0, 1, 2, 3].map((i) => ({
        blur: (this.num('blurStrength', 40) * Math.pow(2, i - 3)).toFixed(2) + 'px',
        mask: 'linear-gradient(to top, transparent ' + (i * 25) + '%, #000 ' + ((i + 1) * 25) + '%)'
      })),
      blurLayers: [0, 1, 2, 3].map((i) => ({
        blur: (this.num('blurStrength', 40) * Math.pow(2, i - 3)).toFixed(2) + 'px',
        mask: 'linear-gradient(to bottom, transparent ' + (i * 25) + '%, #000 ' + ((i + 1) * 25) + '%)'
      })),
      subs,
      widths,
      vwPx: vw + 'px',
      colW: col + 'px',
      wideW: wide + 'px',
      wideM: ((col - wide) / 2) + 'px',
      colLabel: col + 'px · WIDE ' + wide + 'px',
      guideO: this.state.guides ? 1 : 0,
      guideLabel: this.state.guides ? 'HIDE GUTTERS' : 'SHOW GUTTERS',
      toggleGuides: () => this.setState({ guides: !this.state.guides }),
      setScroller: (el) => { this.scroller = el; },
      refIntro: (el) => { this.secs.intro = el; },
      refImpact: (el) => { this.secs.impact = el; },
      refProblem: (el) => { this.secs.problem = el; },
      refDesign: (el) => { this.secs.design = el; },
      setHdr: (el) => { this.hdr = el; },
      onScroll: () => { this.measure(); this.hdrScroll(); },
      toIntro: () => this.go('intro'),
      ...delays,
      rowH: h ? '24px' : '0px',
      rowO: h ? 1 : 0,
      rowX: h ? 'translateX(0)' : 'translateX(-6px)',
      labelO: h ? 1 : 0,
      labelX: h ? 'translateX(0)' : 'translateX(-6px)',
      indent: h ? '14px' : '0px',
      indentDelay: h ? '60ms' : '0ms',
      blur: 'none',
      hoverOn: () => this.setState({ hover: true }),
      hoverOff: () => this.setState({ hover: false }),
      panelBg: 'transparent',
      panelShadow: 'none'
    };
  }
}




const DEFAULTS = {
  "topEdge": true,
  "topEdgeMode": "Always on",
  "flareAmount": 0.3,
  "flareZone": 0.14,
  "blurStrength": 40,
  "blurHeight": 120
};

class AnchoragePage extends viewportBridge(Logic) {
  static defaultProps = DEFAULTS;
  render() {
    const v = this.renderVals();
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        {" "}{" "}{" "}<div style={{position: "fixed", inset: "0", overflow: "hidden", background: "#2A2F33", color: "#1D344A", fontFamily: "'Public Sans', system-ui, sans-serif"}}>{" "}<div style={{position: "absolute", left: "0", top: "0", bottom: "0", width: v.vwPx, background: "#D9D9D2", overflow: "hidden", transition: "width 0.4s cubic-bezier(0.22,1,0.36,1)"}}>{" "}<div aria-hidden={"true"} style={{position: "absolute", top: "0", bottom: "0", left: "0", width: "184px", background: "repeating-linear-gradient(135deg, rgba(248,101,27,0.10) 0 6px, transparent 6px 12px)", borderRight: "1px dashed rgba(248,101,27,0.6)", opacity: v.guideO, pointerEvents: "none", zIndex: "2"}}></div>{" "}<div aria-hidden={"true"} style={{position: "absolute", top: "0", bottom: "0", right: "0", width: "184px", background: "repeating-linear-gradient(135deg, rgba(248,101,27,0.10) 0 6px, transparent 6px 12px)", borderLeft: "1px dashed rgba(248,101,27,0.6)", opacity: v.guideO, pointerEvents: "none", zIndex: "2"}}></div>{" "}<svg width={"0"} height={"0"} aria-hidden={"true"} style={{position: "absolute"}}>{" "}<filter id={"np-flare"} x={"0"} y={"0"} width={"100%"} height={"100%"} primitiveUnits={"userSpaceOnUse"} colorInterpolationFilters={"sRGB"}>{" "}<feImage ref={v.setFlareImg} x={"0"} y={"0"} width={"1440"} height={"900"} preserveAspectRatio={"none"} result={"m"} />{" "}<feDisplacementMap in={"SourceGraphic"} in2={"m"} scale={"510"} xChannelSelector={"R"} yChannelSelector={"B"} result={"d"} />{" "}<feOffset in={"d"} dx={"1"} dy={"1"} result={"o"} />{" "}<feImage ref={v.setFlareTopImg} x={"0"} y={"0"} width={"1440"} height={"900"} preserveAspectRatio={"none"} result={"mt"} />{" "}<feDisplacementMap ref={v.setFlareTopDisp} in={"o"} in2={"mt"} scale={"0"} xChannelSelector={"R"} yChannelSelector={"B"} result={"dt"} />{" "}<feOffset ref={v.setFlareTopOff} in={"dt"} dx={"0"} dy={"0"} />{" "}</filter>{" "}</svg>{" "}<div style={{position: "absolute", inset: "0", filter: v.pageFlare}}>{" "}<div ref={v.setScroller} onScroll={v.onScroll} style={{position: "absolute", inset: "0", overflowY: "auto"}}>{" "}<div aria-hidden={"true"} style={{height: "72px"}}></div>{" "}<main style={{width: v.colW, margin: "0 auto", padding: "134px 0 400px"}}>{" "}<section data-gs={"intro"} ref={v.refIntro} style={{display: "flex", paddingBottom: "120px"}}>{" "}<div data-gf={"1"} style={{width: "25%", flexShrink: "0", display: "flex", flexDirection: "column", gap: "4px"}}>{" "}<h1 style={{margin: "0", fontSize: "14px", lineHeight: "30px", fontWeight: "600"}}>{"Anchorage Digital"}</h1>{" "}<p style={{margin: "0", fontSize: "14px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"2022 \u2014 Now"}<br />{"Staff product designer"}</p>{" "}</div>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<p data-gt={"1"} data-gt-load={"1"} style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontSize: "40px", lineHeight: "1.1", letterSpacing: "-0.02em"}}>{"Led USD banking, launching payments and interest that earned "}<em style={{fontWeight: "300"}}>{"$1M"}</em>{" in 3 months."}</p>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "20px", lineHeight: "1.45", color: "rgba(29,52,74,0.8)"}}>{"I lead design for USD banking at Anchorage Digital, the first federally chartered crypto bank."}</p>{" "}</div>{" "}</section>{" "}<img data-gf={"intro"} src={"/v5/media/anchorage-cash.jpg"} alt={"Anchorage cash management app"} style={{display: "block", width: v.wideW, height: "auto", aspectRatio: "1200 / 675", margin: `0 0 120px ${v.wideM}`, objectFit: "cover"}} />{" "}<section ref={v.refImpact} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"IMPACT"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "40px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"Payments and interest that paid for themselves in a quarter"}</h2>{" "}<div style={{display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "24px"}}>{" "}<div data-gf={"1"} style={{borderTop: "1px solid rgba(29,52,74,0.2)", paddingTop: "12px"}}><p style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300", fontSize: "56px", lineHeight: "1"}}>{"$1M"}</p><p style={{margin: "8px 0 0", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"INTEREST EARNED"}</p></div>{" "}<div data-gf={"1"} style={{borderTop: "1px solid rgba(29,52,74,0.2)", paddingTop: "12px"}}><p style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300", fontSize: "56px", lineHeight: "1"}}>{"3"}</p><p style={{margin: "8px 0 0", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"MONTHS TO GET THERE"}</p></div>{" "}<div data-gf={"1"} style={{borderTop: "1px solid rgba(29,52,74,0.2)", paddingTop: "12px"}}><p style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300", fontSize: "56px", lineHeight: "1", color: "rgba(29,52,74,0.35)"}}>{"00"}</p><p style={{margin: "8px 0 0", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"THIRD NUMBER TK"}</p></div>{" "}</div>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"Placeholder: the outcome in a sentence or two. Payments and interest launched, earning $1M in the first 3 months."}</p>{" "}</div>{" "}</div>{" "}</section>{" "}<section ref={v.refProblem} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"PROBLEM"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"Moving dollars in and out of a crypto bank was slow and manual"}</h2>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"Placeholder: what Anchorage does and who it serves (institutions, banks, funds), and where USD banking fits next to custody and trading."}</p>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"Placeholder: who it hurt, what it cost the business, and what I set out to change."}</p>{" "}</div>{" "}</div>{" "}</section>{" "}<section ref={v.refDesign}>{" "}<div style={{display: "flex", paddingBottom: "56px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"DESIGN"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"Trusted Destinations: making it safe to send money out"}</h2>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"Placeholder: why fiat destinations are set up on the web dashboard, how the app hands people off to their computer, and what it did for security and support load."}</p>{" "}</div>{" "}</div>{" "}<img data-gf={"1"} src={"/v5/media/anchorage-tile-4.jpg"} alt={"Trusted Destinations phone flow"} style={{display: "block", width: v.wideW, height: "auto", aspectRatio: "1200 / 546", margin: `0 0 56px ${v.wideM}`, objectFit: "cover"}} />{" "}<img data-gf={"1"} src={"/v5/media/anchorage-wallet.jpg"} alt={"Virtual accounts charts"} style={{display: "block", width: v.wideW, height: "auto", aspectRatio: "1200 / 432", marginLeft: v.wideM, objectFit: "cover"}} />{" "}</section>{" "}</main>{" "}</div>{" "}</div>{" "}<div aria-hidden={"true"} style={{position: "absolute", left: "-60px", right: "-60px", bottom: "-60px", paddingBottom: "60px", boxSizing: "content-box", height: v.stripH, pointerEvents: "none", zIndex: "1", opacity: v.stripO}}>{" "}{(v.blurLayers || []).map((b, b__i) => (<React.Fragment key={b__i}>{" "}<div style={{position: "absolute", inset: "0", backdropFilter: `blur(${b.blur})`, WebkitBackdropFilter: `blur(${b.blur})`, WebkitMaskImage: b.mask, maskImage: b.mask}}></div>{" "}</React.Fragment>))}{" "}</div>{" "}<div ref={v.setTopStrip} aria-hidden={"true"} style={{position: "absolute", left: "-60px", right: "-60px", top: "-60px", paddingTop: "60px", boxSizing: "content-box", height: v.stripH, pointerEvents: "none", zIndex: "1", opacity: "0"}}>{" "}{(v.blurLayersTop || []).map((b, b__i) => (<React.Fragment key={b__i}>{" "}<div style={{position: "absolute", inset: "0", backdropFilter: `blur(${b.blur})`, WebkitBackdropFilter: `blur(${b.blur})`, WebkitMaskImage: b.mask, maskImage: b.mask}}></div>{" "}</React.Fragment>))}{" "}</div>{" "}<header ref={v.setHdr} style={{position: "absolute", top: "0", left: "0", right: "0", zIndex: "5", display: "flex", justifyContent: "space-between", alignItems: "center", height: "72px", padding: "0 32px", transition: "transform 0.3s linear"}}>{" "}<a href={"/"} aria-label={"Jofo Domingo, home"} style={{display: "inline-flex", gap: "3px", textDecoration: "none"}}><span style={{width: "14px", height: "14px", background: "#F8651B", borderRadius: "2px"}}></span><span style={{width: "14px", height: "14px", background: "#F8651B", borderRadius: "2px"}}></span></a>{" "}<p style={{margin: "0", display: "flex", alignItems: "center", gap: "12px", fontSize: "13px", letterSpacing: "0.04em"}}><span style={{color: "rgba(29,52,74,0.55)"}}>{"BK, NY \u00b7 "}{v.bkTime}</span><a href={"https://calendar.app.google/NuNooSQ9YXjBcWNTA"} style={{textDecoration: "none", fontWeight: "600"}}>{"[LET\u2019S CHAT \u2192]"}</a></p>{" "}</header>{" "}<nav aria-label={"Site"} style={{position: "absolute", left: "18px", top: "196px", display: "flex", flexDirection: "column", padding: "10px 18px 10px 14px", borderRadius: "12px", background: v.panelBg, boxShadow: v.panelShadow, backdropFilter: v.blur, transition: "background 0.25s linear, box-shadow 0.25s linear"}} onMouseEnter={v.hoverOn} onMouseLeave={v.hoverOff}>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d0}}><a className={"ln-top"} href={"/"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"Intro"}</a></div>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d1}}><a className={"ln-top"} href={"/"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "#1D344A"}}>{"Work"}</a></div>{" "}<div style={{paddingLeft: v.indent, transition: `padding-left 0.35s linear ${v.indentDelay}`}}>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d2}}><button type={"button"} onClick={v.toIntro} style={{all: "unset", cursor: "pointer", fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "#1D344A"}}>{"Anchorage"}</button></div>{" "}{(v.subs || []).map((s, s__i) => (<React.Fragment key={s__i}>{" "}<button type={"button"} className={"ln-item"} onClick={s.go} aria-label={s.label} style={{all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: "12px", height: "24px"}}>{" "}<span className={s.tickCls} style={{position: "relative", display: "block", width: s.tickW, height: "2px", borderRadius: "2px", overflow: "hidden", background: s.tickBg, transition: "width 0.3s linear, background 0.2s linear"}}><span style={{position: "absolute", inset: "0", background: "#1D344A", transformOrigin: "left", transform: `scaleX(${s.fill})`, opacity: s.fillOpacity, transition: "opacity 0.3s linear"}}></span></span>{" "}<span className={"ln-label"} style={{fontSize: "12px", lineHeight: "24px", whiteSpace: "nowrap", fontFamily: s.font, fontStyle: s.italic, fontWeight: s.weight, color: s.color, opacity: v.labelO, transform: v.labelX, transition: "opacity 0.25s linear, transform 0.3s linear, color 0.2s linear", transitionDelay: s.delay}}>{s.label}</span>{" "}</button>{" "}</React.Fragment>))}{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d3}}><a className={"ln-top"} href={"/design/chipp"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"Chipp.ai"}</a></div>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d5}}><a className={"ln-top"} href={"/design/elevenlabs"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"ElevenLabs"}</a></div>{" "}</div>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d6}}><a className={"ln-top"} href={"/about"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"About"}</a></div>{" "}</nav>{" "}</div>{" "}<p style={{position: "absolute", right: "24px", bottom: "16px", margin: "0", fontSize: "12px", letterSpacing: "0.06em", color: "rgba(29,52,74,0.5)"}}>{"PROTOTYPE \u00b7 HOVER THE STROKES TO OPEN THE NAV"}</p>{" "}{" "}</div>{" "}{" "}
      </>
    );
  }
}

export default AnchoragePage as unknown as React.ComponentType;
