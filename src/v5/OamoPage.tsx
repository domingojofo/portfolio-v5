// @ts-nocheck
"use client";
// Generated from the jofo.design canvas artboard port-Oamo-Template.dc.html by tools/canvas-port/dc2tsx.py.
// The template and logic are kept as the canvas had them, so the canvas and the site stay in step.
import React from "react";
import { viewportBridge } from "./viewport";

const CSS = "\n\nbody{margin:0;background:#D9D9D2}\na{color:#1D344A}a:hover{color:#F8651B}\n.ct-item:hover .ct-label{color:#1D344A!important}\n.ct-item:hover .ct-tick{background:rgba(29,52,74,0.6)!important}\n.ct-item:hover .ct-tick.idle{width:18px!important}\n.ct-top:hover{color:#1D344A!important}\n.ct-scroll{scrollbar-width:none}.ct-scroll::-webkit-scrollbar{display:none}\n";


class Logic extends React.Component<any, any> {
  constructor(props) {
    super(props);
    this.state = { hover: false, active: 'intro', progress: 0, vw: 1440, tick: 0 };
    this.secs = {};
    this.order = [['intro', 'Intro'], ['impact', 'Impact'], ['problem', 'Problem'], ['research', 'Research'], ['define', 'Define'], ['explore', 'Explore'], ['solution', 'Solution'], ['system', 'System']];
  }
  componentDidMount() { setTimeout(() => this.measure(), 0); this.startClock(); setTimeout(() => this.gtInit(), 0); }
  // Brooklyn time for the header, refreshed every 15s
  bkTime() { if (!this.state.mounted) return ''; try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(new Date()); } catch (e) { return ''; } }
  startClock() { if (!this.clock) this.clock = setInterval(() => this.setState({ tick: Date.now() }), 15000); }
  componentWillUnmount() { clearInterval(this.clock); this.gtStop(); }

  // which section is being read: the last one whose top passed 300px into the window; progress = how far through it
  measure() {
    this.flareTop();
    const sc = this.scroller;
    if (!sc) return;
    const top = sc.scrollTop + 300;
    const ids = this.order.map((o) => o[0]);
    let active = 'intro', progress = 0;
    for (let i = 0; i < ids.length; i++) {
      const el = this.secs[ids[i]];
      if (el && el.offsetTop <= top) {
        active = ids[i];
        const next = this.secs[ids[i + 1]];
        const end = next ? next.offsetTop : sc.scrollHeight;
        progress = Math.max(0, Math.min(1, (top - el.offsetTop) / Math.max(1, end - el.offsetTop)));
      }
    }
    if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) { active = ids[ids.length - 1]; progress = 1; }
    if (active !== this.state.active || Math.abs(progress - this.state.progress) > 0.01) this.setState({ active, progress });
  }
  go(id) {
    const el = this.secs[id];
    if (this.scroller && el) this.scroller.scrollTo({ top: id === 'intro' ? 0 : Math.max(0, el.offsetTop - 120), behavior: 'smooth' });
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
    // Strokes at rest; hover reveals the whole tree (linear, 30ms stagger, from -6px). Ticks: active one grows and fills as you read, past ones darken.
    const h = this.state.hover;
    const ids = this.order.map((o) => o[0]);
    const ai = ids.indexOf(this.state.active);
    const seq = [0, 1, 2, 3, 4, 13, 14];
    const delays = {};
    seq.forEach((n, i) => { delays['d' + i] = h ? (n * 30) + 'ms' : '0ms'; });
    const subs = this.order.map(([id, label], i) => {
      const on = id === this.state.active;
      const past = ai > i;
      return {
        label,
        go: () => this.go(id),
        current: on ? 'true' : 'false',
        tickCls: on ? 'ct-tick' : 'ct-tick idle',
        tickW: on ? '28px' : '10px',
        tickBg: past ? 'rgba(29,52,74,0.5)' : 'rgba(29,52,74,0.2)',
        fill: on ? this.state.progress : 0,
        fillOpacity: on ? 1 : 0,
        font: on ? 'var(--font-gelica), Georgia, serif' : "'Public Sans', system-ui, sans-serif",
        italic: on ? 'italic' : 'normal',
        weight: on ? 600 : 400,
        color: on ? '#0F2132' : 'rgba(29,52,74,0.55)',
        delay: h ? ((5 + i) * 30) + 'ms' : '0ms'
      };
    });
    // Protected gutter: 184px each side, column min(960, vw - 368), wide images min(1200, vw - 368)
    const vw = this.state.vw, GUTTER = 184;
    const col = Math.min(960, vw - GUTTER * 2), wide = Math.min(1200, vw - GUTTER * 2);
    return {
      vwPx: vw + 'px',
      bkTime: this.bkTime(),
      widths: [1440, 1280, 1100, 1024, 768].map((w) => ({
        label: w,
        pick: () => { this.setState({ vw: w }); setTimeout(() => { if (this.measure) this.measure(); }, 450); },
        bg: w === vw ? '#E9E9E4' : 'transparent',
        fg: w === vw ? '#0F2132' : '#E9E9E4'
      })),
      setFlareTopImg: (el) => { if (el && el !== this.flareTopImg) { this.flareTopImg = el; this.flareKey = ''; el.setAttribute('width', String(this.state.vw || 1440)); setTimeout(() => this.flareMap(), 0); } },
      setFlareTopDisp: (el) => { this.ftDisp = el; },
      setFlareTopOff: (el) => { this.ftOff = el; },
      setTopStrip: (el) => { this.ftStrip = el; if (el) setTimeout(() => this.flareTop(), 0); },
      _ft: (setTimeout(() => this.flareTop(), 0), ''),
      setFlareImg: (el) => { if (el && el !== this.flareImg) { this.flareImg = el; this.flareKey = ''; setTimeout(() => this.flareMap(), 0); } },
      pageFlare: this.num('flareAmount', 0.3) > 0 ? 'url(#ct-flare)' : 'none',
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
      ...delays,
      colW: col + 'px',
      wideW: wide + 'px',
      wideM: ((col - wide) / 2) + 'px',
      setScroller: (el) => { this.scroller = el; },
      onScroll: () => this.measure(),
      toTop: () => this.go('intro'),
      refIntro: (el) => { this.secs.intro = el; },
      refImpact: (el) => { this.secs.impact = el; },
      refProblem: (el) => { this.secs.problem = el; },
      refResearch: (el) => { this.secs.research = el; },
      refDefine: (el) => { this.secs.define = el; },
      refExplore: (el) => { this.secs.explore = el; },
      refSolution: (el) => { this.secs.solution = el; },
      refSystem: (el) => { this.secs.system = el; },
      rowH: h ? '24px' : '0px',
      rowO: h ? 1 : 0,
      rowX: h ? 'translateX(0)' : 'translateX(-6px)',
      labelO: h ? 1 : 0,
      labelX: h ? 'translateX(0)' : 'translateX(-6px)',
      indent: h ? '14px' : '0px',
      indentDelay: h ? '60ms' : '0ms',
      hoverOn: () => this.setState({ hover: true }),
      hoverOff: () => this.setState({ hover: false })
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

class OamoPage extends viewportBridge(Logic) {
  static defaultProps = DEFAULTS;
  render() {
    const v = this.renderVals();
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        {" "}{" "}{" "}<div style={{position: "fixed", inset: "0", overflow: "hidden", background: "#2A2F33", color: "#1D344A", fontFamily: "'Public Sans', system-ui, sans-serif"}}>{" "}<div style={{position: "absolute", left: "0", top: "0", bottom: "0", width: v.vwPx, overflow: "hidden", background: "#D9D9D2", transition: "width 0.4s cubic-bezier(0.22,1,0.36,1)"}}>{" "}<svg width={"0"} height={"0"} aria-hidden={"true"} style={{position: "absolute"}}>{" "}<filter id={"ct-flare"} x={"0"} y={"0"} width={"100%"} height={"100%"} primitiveUnits={"userSpaceOnUse"} colorInterpolationFilters={"sRGB"}>{" "}<feImage ref={v.setFlareImg} x={"0"} y={"0"} width={"1440"} height={"900"} preserveAspectRatio={"none"} result={"m"} />{" "}<feDisplacementMap in={"SourceGraphic"} in2={"m"} scale={"510"} xChannelSelector={"R"} yChannelSelector={"B"} result={"d"} />{" "}<feOffset in={"d"} dx={"1"} dy={"1"} result={"o"} />{" "}<feImage ref={v.setFlareTopImg} x={"0"} y={"0"} width={"1440"} height={"900"} preserveAspectRatio={"none"} result={"mt"} />{" "}<feDisplacementMap ref={v.setFlareTopDisp} in={"o"} in2={"mt"} scale={"0"} xChannelSelector={"R"} yChannelSelector={"B"} result={"dt"} />{" "}<feOffset ref={v.setFlareTopOff} in={"dt"} dx={"0"} dy={"0"} />{" "}</filter>{" "}</svg>{" "}<div style={{position: "absolute", inset: "0", filter: v.pageFlare}}>{" "}<div className={"ct-scroll"} ref={v.setScroller} onScroll={v.onScroll} style={{position: "absolute", inset: "0", overflowY: "auto", scrollBehavior: "smooth"}}>{" "}<header style={{display: "flex", justifyContent: "space-between", alignItems: "center", height: "72px", padding: "0 32px"}}>{" "}<a href={"/"} aria-label={"Jofo Domingo, home"} style={{display: "inline-flex", gap: "3px", textDecoration: "none"}}><span style={{width: "14px", height: "14px", background: "#F8651B", borderRadius: "2px"}}></span><span style={{width: "14px", height: "14px", background: "#F8651B", borderRadius: "2px"}}></span></a>{" "}<p style={{margin: "0", display: "flex", alignItems: "center", gap: "12px", fontSize: "13px", letterSpacing: "0.04em"}}><span style={{color: "rgba(29,52,74,0.55)"}}>{"BK, NY \u00b7 "}{v.bkTime}</span><a href={"https://calendar.app.google/NuNooSQ9YXjBcWNTA"} style={{textDecoration: "none", fontWeight: "600"}}>{"[LET\u2019S CHAT \u2192]"}</a></p>{" "}</header>{" "}<main style={{width: v.colW, margin: "0 auto", padding: "134px 0 0"}}>{" "}<section data-gs={"intro"} ref={v.refIntro} style={{display: "flex", paddingBottom: "120px"}}>{" "}<div data-gf={"1"} style={{width: "25%", flexShrink: "0", display: "flex", flexDirection: "column", gap: "4px"}}>{" "}<h1 style={{margin: "0", fontSize: "14px", lineHeight: "30px", fontWeight: "600"}}>{"Oamo"}</h1>{" "}<p style={{margin: "0", fontSize: "14px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"Web3 data platform"}<br />{"Product Design Lead"}</p>{" "}</div>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<p data-gt={"1"} data-gt-load={"1"} style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontSize: "40px", lineHeight: "1.1", letterSpacing: "-0.02em"}}>{"People came for the reward and left. I redesigned Oamo so they "}<em style={{fontWeight: "300"}}>{"stayed"}</em>{" for the brands."}</p>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "20px", lineHeight: "1.45", color: "rgba(29,52,74,0.8)"}}>{"Oamo lets people package their web3 activity, share it anonymously with brands, and get rewarded for it. Brands get a way to find and reach the right users without knowing who they are."}</p>{" "}<div data-gf={"1"} style={{display: "flex", flexDirection: "column", gap: "8px", paddingTop: "16px"}}>{" "}<p style={{margin: "0", fontSize: "12px", lineHeight: "20px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"MY ROLE"}</p>{" "}<p style={{margin: "0", fontSize: "16px", lineHeight: "1.625"}}>{"Design strategy "}<b style={{fontWeight: "400", color: "#F8651B"}}>{"\u00b7"}</b>{" Interface design "}<b style={{fontWeight: "400", color: "#F8651B"}}>{"\u00b7"}</b>{" UX research and interviews "}<b style={{fontWeight: "400", color: "#F8651B"}}>{"\u00b7"}</b>{" Design system"}</p>{" "}</div>{" "}</div>{" "}</section>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"The new Oamo landing page: anonymously match with brands based on your online activity"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 32 \u00b7 The new Oamo landing page: anonymously match with brands based on your online activity"}</div></figure>{" "}<section ref={v.refImpact} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"IMPACT"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "40px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"More offers completed, longer sessions, and a product brands paid for"}</h2>{" "}<div style={{display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "32px 24px"}}>{" "}<div data-gf={"1"} style={{borderTop: "1px solid rgba(29,52,74,0.2)", paddingTop: "12px"}}><p style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300", fontSize: "56px", lineHeight: "1"}}>{"+120%"}</p><p style={{margin: "8px 0 0", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"OFFER COMPLETION RATE"}</p></div>{" "}<div data-gf={"1"} style={{borderTop: "1px solid rgba(29,52,74,0.2)", paddingTop: "12px"}}><p style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300", fontSize: "56px", lineHeight: "1"}}>{"+62.5%"}</p><p style={{margin: "8px 0 0", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"AVERAGE SESSION LENGTH"}</p></div>{" "}<div data-gf={"1"} style={{borderTop: "1px solid rgba(29,52,74,0.2)", paddingTop: "12px"}}><p style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300", fontSize: "56px", lineHeight: "1"}}>{"3x \u00b7 2x"}</p><p style={{margin: "8px 0 0", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"BRAND PASSES PUBLISHED \u00b7 OFFERS SENT"}</p></div>{" "}<div data-gf={"1"} style={{borderTop: "1px solid rgba(29,52,74,0.2)", paddingTop: "12px"}}><p style={{margin: "0", fontFamily: "var(--font-gelica), Georgia, serif", fontWeight: "300", fontSize: "56px", lineHeight: "1"}}>{"$50k"}</p><p style={{margin: "8px 0 0", fontSize: "12px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"REVENUE FROM BRAND CONTRACTS"}</p></div>{" "}</div>{" "}</div>{" "}</div>{" "}</section>{" "}<section ref={v.refProblem} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex", paddingBottom: "56px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"PROBLEM"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"A strong launch, then people took the reward and left"}</h2>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"Oamo launched to more than 50,000 signups, 60% of them became users, and over 85% of the feedback on the experience was positive."}</p><p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"But the numbers that mattered to the business slid. Conversions dropped by half, only a quarter of offers were completed, and just one in three data pools was posted regularly. Fewer pools meant fewer reasons for people to come back."}</p>{" "}</div>{" "}</div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"Problem metrics: 50% drop in conversions, 25% offer completion, 1/3 of pools posted regularly"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 58 \u00b7 Problem metrics: 50% drop in conversions, 25% offer completion, 1/3 of pools posted regularly"}</div></figure>{" "}</section>{" "}<section ref={v.refResearch} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex", paddingBottom: "56px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"RESEARCH"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"Pausing the design work to talk to people"}</h2>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"Before designing anything new, I ran interviews with both sides of the marketplace: the people sharing their data and the brands buying it."}</p><p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"I asked how they thought a data pool worked, what stopped them coming back after they earned, and what felt missing."}</p>{" "}</div>{" "}</div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"Interview questions over screenshots of the current product"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 55 \u00b7 Interview questions over screenshots of the current product"}</div></figure>{" "}<div style={{display: "flex", gap: "0", paddingBottom: "24px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"DATA SELLERS"}</p>{" "}<blockquote data-gf={"1"} style={{margin: "0", flex: "1", maxWidth: "640px", fontFamily: "var(--font-gelica), Georgia, serif", fontSize: "28px", lineHeight: "1.2", letterSpacing: "-0.01em"}}>{"\u201cThe only value seen is the reward, not the relationship itself.\u201d"}</blockquote>{" "}</div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"The data pools screen, where the reward was the whole story"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 56 \u00b7 The data pools screen, where the reward was the whole story"}</div></figure>{" "}<div style={{display: "flex", gap: "0", paddingBottom: "24px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"DATA SELLERS"}</p>{" "}<blockquote data-gf={"1"} style={{margin: "0", flex: "1", maxWidth: "640px", fontFamily: "var(--font-gelica), Georgia, serif", fontSize: "28px", lineHeight: "1.2", letterSpacing: "-0.01em"}}>{"\u201cI know which wallets have this activity so I can get the reward. Why should I connect all of them?\u201d"}</blockquote>{" "}</div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"The pool modal, asking people to connect wallets for a single reward"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 23 \u00b7 The pool modal, asking people to connect wallets for a single reward"}</div></figure>{" "}<div style={{display: "flex", gap: "0", paddingBottom: "24px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"DATA BUYERS"}</p>{" "}<blockquote data-gf={"1"} style={{margin: "0", flex: "1", maxWidth: "640px", fontFamily: "var(--font-gelica), Georgia, serif", fontSize: "28px", lineHeight: "1.2", letterSpacing: "-0.01em"}}>{"\u201cUnderstanding who the profiles that are interacting with us is pretty limited with Oamo.\u201d"}</blockquote>{" "}</div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"The business view, with little insight into who joined a pool"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 24 \u00b7 The business view, with little insight into who joined a pool"}</div></figure>{" "}</section>{" "}<section ref={v.refDefine} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex", paddingBottom: "0px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"DEFINE"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"How might we help people see beyond the reward?"}</h2>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"The product sold a transaction. People connected one wallet, took the reward, and left, and brands couldn\u2019t tell who they had reached. Without a clear way to show the value of a data pool, both sides felt friction."}</p><p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"So the question became: how might we get people to see value beyond rewards, so they complete more offers, brands get more from their data, and more pools get posted?"}</p><p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"We set four measures of success: "}<b style={{fontWeight: "500", color: "#1D344A"}}>{"value beyond rewards"}</b>{", "}<b style={{fontWeight: "500", color: "#1D344A"}}>{"education"}</b>{", "}<b style={{fontWeight: "500", color: "#1D344A"}}>{"brand control"}</b>{", and "}<b style={{fontWeight: "500", color: "#1D344A"}}>{"social proof"}</b>{"."}</p>{" "}</div>{" "}</div>{" "}</section>{" "}<section ref={v.refExplore} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex", paddingBottom: "56px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"EXPLORE"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"Five directions, one that stuck"}</h2>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"I explored ways to teach people what Oamo was for, to reward a richer profile, and to give brands a reason to keep posting."}</p>{" "}</div>{" "}</div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"Exploration: a video explainer"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 29 \u00b7 Exploration: a video explainer"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}><b style={{fontWeight: "500", color: "#1D344A"}}>{"Video explainer."}</b>{" Teach the value of a data pool before asking for anything."}</figcaption></figure>{" "}<div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", width: v.wideW, marginLeft: v.wideM}}><div style={{minWidth: "0"}}><figure data-gf={"1"} style={{display: "block", width: "100%", margin: "0 0 56px"}}><div role={"img"} aria-label={"Exploration: gamified profile connections"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 61 \u00b7 Exploration: gamified profile connections"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}><b style={{fontWeight: "500", color: "#1D344A"}}>{"Gamified connections."}</b>{" Reward people for connecting all their wallets and accounts."}</figcaption></figure></div><div style={{minWidth: "0"}}><figure data-gf={"1"} style={{display: "block", width: "100%", margin: "0 0 56px"}}><div role={"img"} aria-label={"Exploration: updated data pool content"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 30 \u00b7 Exploration: updated data pool content"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}><b style={{fontWeight: "500", color: "#1D344A"}}>{"Pool content."}</b>{" Less about requirements and rewards, more about the brand and what you get."}</figcaption></figure></div></div>{" "}<div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", width: v.wideW, marginLeft: v.wideM}}><div style={{minWidth: "0"}}><figure data-gf={"1"} style={{display: "block", width: "100%", margin: "0 0 56px"}}><div role={"img"} aria-label={"Exploration: analytics dashboard for businesses"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 63 \u00b7 Exploration: analytics dashboard for businesses"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}><b style={{fontWeight: "500", color: "#1D344A"}}>{"Analytics."}</b>{" A space for brands to see how their pools are doing."}</figcaption></figure></div><div style={{minWidth: "0"}}><figure data-gf={"1"} style={{display: "block", width: "100%", margin: "0 0 56px"}}><div role={"img"} aria-label={"Exploration: brand passes for events, sports and games"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 34 \u00b7 Exploration: brand passes for events, sports and games"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}><b style={{fontWeight: "500", color: "#1D344A"}}>{"Brand Passes."}</b>{" Exclusive access and benefits, only for people who qualify. This became the solution."}</figcaption></figure></div></div>{" "}</section>{" "}<section ref={v.refSolution} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex", paddingBottom: "56px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"SOLUTION"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"Brand Passes: a relationship, not a payout"}</h2>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"Data pools became Brand Passes. Instead of a one-time reward, qualifying for a pass gives you ongoing access to a brand: offers, giveaways, and perks."}</p><p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"For brands, a pass is something to own: their own page, in-line editing, and analytics on who joined."}</p>{" "}</div>{" "}</div>{" "}<div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", width: v.wideW, marginLeft: v.wideM}}><div style={{minWidth: "0"}}><figure data-gf={"1"} style={{display: "block", width: "100%", margin: "0 0 56px"}}><div role={"img"} aria-label={"The old landing page"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 73 \u00b7 The old landing page"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"Before: the old landing page."}</figcaption></figure></div><div style={{minWidth: "0"}}><figure data-gf={"1"} style={{display: "block", width: "100%", margin: "0 0 56px"}}><div role={"img"} aria-label={"The new landing page"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 32 \u00b7 The new landing page"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"After: matching with brands, front and centre."}</figcaption></figure></div></div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"New Brand Pass cards with giveaways and countdowns"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 65 \u00b7 New Brand Pass cards with giveaways and countdowns"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"New cards put the brand first, with giveaways and time-limited offers for social proof and urgency."}</figcaption></figure>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"The updated Brand Pass page with eligibility and pool fill"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 35 \u00b7 The updated Brand Pass page with eligibility and pool fill"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"The pass page shows what you get, how full it is, and whether you qualify."}</figcaption></figure>{" "}<div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", width: v.wideW, marginLeft: v.wideM}}><div style={{minWidth: "0"}}><figure data-gf={"1"} style={{display: "block", width: "100%", margin: "0 0 56px"}}><div role={"img"} aria-label={"Org profile with all of a brand\u2019s passes"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 64 \u00b7 Org profile with all of a brand\u2019s passes"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"Each brand gets a profile with all its passes."}</figcaption></figure></div><div style={{minWidth: "0"}}><figure data-gf={"1"} style={{display: "block", width: "100%", margin: "0 0 56px"}}><div role={"img"} aria-label={"Simple in-line editing for businesses"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 31 \u00b7 Simple in-line editing for businesses"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"Businesses edit their passes in place."}</figcaption></figure></div></div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"Brand pass analytics for businesses"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 14 \u00b7 Brand pass analytics for businesses"}</div><figcaption style={{margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "rgba(29,52,74,0.6)"}}>{"Analytics give brands insight into their audience, aggregated from on-chain data."}</figcaption></figure>{" "}</section>{" "}<section ref={v.refSystem} style={{paddingBottom: "160px"}}>{" "}<div style={{display: "flex", paddingBottom: "56px"}}>{" "}<p style={{margin: "0", width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"SYSTEM"}</p>{" "}<div style={{flex: "1", minWidth: "0", maxWidth: "640px", display: "flex", flexDirection: "column", gap: "24px"}}>{" "}<h2 data-gt={"1"} style={{margin: "0", fontSize: "24px", lineHeight: "1.25", fontWeight: "500", letterSpacing: "-0.01em"}}>{"A design system with a shared language for web3"}</h2>{" "}<p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"I built the system in Figma around web3 patterns: connecting a wallet, switching networks, selecting and viewing assets."}</p><p data-gf={"1"} style={{margin: "0", fontSize: "16px", lineHeight: "1.625", color: "rgba(29,52,74,0.8)"}}>{"The goal was to make design, engineering and product move faster together, and to make iteration simpler through a shared language."}</p>{" "}</div>{" "}</div>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"Design system components: wallet connection flows"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 66 \u00b7 Design system components: wallet connection flows"}</div></figure>{" "}<figure data-gf={"1"} style={{display: "block", width: v.wideW, margin: "0 0 56px", marginLeft: v.wideM}}><div role={"img"} aria-label={"Colour palette and typography"} style={{display: "flex", alignItems: "center", justifyContent: "center", width: "100%", aspectRatio: "1920 / 1080", border: "1px dashed rgba(29,52,74,0.35)", color: "rgba(29,52,74,0.5)", fontSize: "13px", letterSpacing: "0.04em", textAlign: "center", padding: "0 24px", boxSizing: "border-box"}}>{"Slide 16 \u00b7 Colour palette and typography"}</div></figure>{" "}</section>{" "}<a href={"/design/elevenlabs"} style={{display: "flex", padding: "40px 0 200px", borderTop: "1px solid rgba(29,52,74,0.12)", textDecoration: "none"}}>{" "}<span style={{width: "25%", flexShrink: "0", fontSize: "12px", lineHeight: "30px", fontWeight: "500", letterSpacing: "0.06em", color: "rgba(29,52,74,0.6)"}}>{"NEXT PROJECT"}</span>{" "}<span style={{fontFamily: "var(--font-gelica), Georgia, serif", fontSize: "40px", lineHeight: "1.1"}}>{"ElevenLabs \u2192"}</span>{" "}</a>{" "}</main>{" "}</div>{" "}</div>{" "}<div aria-hidden={"true"} style={{position: "absolute", left: "-60px", right: "-60px", bottom: "-60px", paddingBottom: "60px", boxSizing: "content-box", height: v.stripH, pointerEvents: "none", zIndex: "1", opacity: v.stripO}}>{" "}{(v.blurLayers || []).map((b, b__i) => (<React.Fragment key={b__i}>{" "}<div style={{position: "absolute", inset: "0", backdropFilter: `blur(${b.blur})`, WebkitBackdropFilter: `blur(${b.blur})`, WebkitMaskImage: b.mask, maskImage: b.mask}}></div>{" "}</React.Fragment>))}{" "}</div>{" "}<div ref={v.setTopStrip} aria-hidden={"true"} style={{position: "absolute", left: "-60px", right: "-60px", top: "-60px", paddingTop: "60px", boxSizing: "content-box", height: v.stripH, pointerEvents: "none", zIndex: "1", opacity: "0"}}>{" "}{(v.blurLayersTop || []).map((b, b__i) => (<React.Fragment key={b__i}>{" "}<div style={{position: "absolute", inset: "0", backdropFilter: `blur(${b.blur})`, WebkitBackdropFilter: `blur(${b.blur})`, WebkitMaskImage: b.mask, maskImage: b.mask}}></div>{" "}</React.Fragment>))}{" "}</div>{" "}<nav aria-label={"Site"} style={{position: "absolute", left: "18px", top: "196px", display: "flex", flexDirection: "column", padding: "10px 18px 10px 14px"}} onMouseEnter={v.hoverOn} onMouseLeave={v.hoverOff}>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d0}}><a className={"ct-top"} href={"/"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"Intro"}</a></div>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d1}}><a className={"ct-top"} href={"/"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "#1D344A"}}>{"Work"}</a></div>{" "}<div style={{paddingLeft: v.indent, transition: `padding-left 0.35s linear ${v.indentDelay}`}}>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d2}}><a className={"ct-top"} href={"/design/anchorage"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"Anchorage"}</a></div>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d3}}><a className={"ct-top"} href={"/design/chipp"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"Chipp.ai"}</a></div>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d4}}><button type={"button"} className={"ct-top"} onClick={v.toTop} style={{all: "unset", cursor: "pointer", fontSize: "12px", lineHeight: "24px", display: "block", color: "#1D344A"}}>{"Oamo"}</button></div>{" "}{(v.subs || []).map((s, s__i) => (<React.Fragment key={s__i}>{" "}<button type={"button"} className={"ct-item"} onClick={s.go} aria-label={s.label} aria-current={s.current} style={{all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: "12px", height: "24px"}}>{" "}<span className={s.tickCls} style={{position: "relative", display: "block", width: s.tickW, height: "2px", borderRadius: "2px", overflow: "hidden", background: s.tickBg, transition: "width 0.3s linear, background 0.2s linear"}}><span style={{position: "absolute", inset: "0", background: "#1D344A", transformOrigin: "left", transform: `scaleX(${s.fill})`, opacity: s.fillOpacity, transition: "opacity 0.3s linear"}}></span></span>{" "}<span className={"ct-label"} style={{fontSize: "12px", lineHeight: "24px", whiteSpace: "nowrap", fontFamily: s.font, fontStyle: s.italic, fontWeight: s.weight, color: s.color, opacity: v.labelO, transform: v.labelX, transition: "opacity 0.25s linear, transform 0.3s linear, color 0.2s linear", transitionDelay: s.delay}}>{s.label}</span>{" "}</button>{" "}</React.Fragment>))}{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d5}}><a className={"ct-top"} href={"/design/elevenlabs"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"ElevenLabs"}</a></div>{" "}</div>{" "}<div style={{overflow: "hidden", maxHeight: v.rowH, opacity: v.rowO, transform: v.rowX, transition: "max-height 0.35s linear, opacity 0.25s linear, transform 0.3s linear", transitionDelay: v.d6}}><a className={"ct-top"} href={"/about"} style={{fontSize: "12px", lineHeight: "24px", textDecoration: "none", display: "block", color: "rgba(29,52,74,0.55)"}}>{"About"}</a></div>{" "}</nav>{" "}</div>{" "}{" "}</div>{" "}{" "}
      </>
    );
  }
}

export default OamoPage as unknown as React.ComponentType;
