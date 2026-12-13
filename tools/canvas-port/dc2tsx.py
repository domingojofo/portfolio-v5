import os
"""Convert a jofo.design canvas artboard (.dc.html: template + DCLogic class) into a React client component."""
import re, sys, json, html
from html.parser import HTMLParser

BLOB = dict(l.split() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blobmap.txt')) if l.strip())
ROUTES = {'Home-Prototype.dc.html': '/', 'Edit-Home.dc.html': '/', 'Main.dc.html': '/',
          'Chipp-Template.dc.html': '/design/chipp', 'Edit-Chipp.dc.html': '/design/chipp',
          'Nav-Prototype.dc.html': '/design/anchorage', 'Edit-Anchorage.dc.html': '/design/anchorage',
          'Oamo-Template.dc.html': '/design/oamo', 'ElevenLabs-Template.dc.html': '/design/elevenlabs',
          'Edit-ElevenLabs.dc.html': '/design/elevenlabs', 'About-Template.dc.html': '/about', 'Edit-About.dc.html': '/about'}
SERIF = 'var(--font-gelica), Georgia, serif'

def fix_text(s):
    s = re.sub(r'/_blob/([0-9a-f]{32})', lambda m: BLOB.get(m[1], m[0]), s)
    for k, v in ROUTES.items():
        s = s.replace(k, v)
    s = s.replace('Gelica, Georgia, serif', SERIF)
    return s

VOID = {'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr'}
SVG_TAGS = {t.lower(): t for t in ['feImage','feDisplacementMap','feOffset','feGaussianBlur','feColorMatrix','feComposite','feComponentTransfer','feFuncR','feFuncG','feFuncB','feFuncA','feTurbulence','feMerge','feMergeNode','feBlend','feFlood','feMorphology','linearGradient','radialGradient','clipPath','textPath','foreignObject']}
SVG_ATTRS = {a.lower(): a for a in ['preserveAspectRatio','xChannelSelector','yChannelSelector','primitiveUnits','stdDeviation','viewBox','baseFrequency','numOctaves','gradientUnits','gradientTransform','tableValues','filterUnits','patternUnits','spreadMethod','markerWidth','markerHeight','refX','refY','pathLength','startOffset','textLength','lengthAdjust','maskUnits','maskContentUnits','clipPathUnits','kernelMatrix','surfaceScale','specularExponent','diffuseConstant','edgeMode','stitchTiles','k1','k2','k3','k4']}
ATTR = {'class': 'className', 'for': 'htmlFor', 'tabindex': 'tabIndex', 'autoplay': 'autoPlay', 'playsinline': 'playsInline',
        'srcset': 'srcSet', 'crossorigin': 'crossOrigin', 'readonly': 'readOnly', 'maxlength': 'maxLength', 'colspan': 'colSpan',
        'rowspan': 'rowSpan', 'contenteditable': 'contentEditable', 'spellcheck': 'spellCheck', 'enterkeyhint': 'enterKeyHint',
        'autocomplete': 'autoComplete', 'datetime': 'dateTime', 'referrerpolicy': 'referrerPolicy', 'fetchpriority': 'fetchPriority', 'decoding': 'decoding'}
EVENTS = ['click','scroll','mouseenter','mouseleave','mousemove','mousedown','mouseup','pointerdown','pointermove','pointerup','pointerleave','pointerenter','pointercancel','keydown','keyup','wheel','load','error','input','change','focus','blur','touchstart','touchmove','touchend','dragstart','loadeddata','canplay','ended','timeupdate','contextmenu','dblclick','submit']
EVMAP = {}
EVMAP.update({'onmouseenter':'onMouseEnter','onmouseleave':'onMouseLeave','onmousemove':'onMouseMove','onmousedown':'onMouseDown','onmouseup':'onMouseUp','onpointerdown':'onPointerDown','onpointermove':'onPointerMove','onpointerup':'onPointerUp','onpointerleave':'onPointerLeave','onpointerenter':'onPointerEnter','onpointercancel':'onPointerCancel','onkeydown':'onKeyDown','onkeyup':'onKeyUp','ontouchstart':'onTouchStart','ontouchmove':'onTouchMove','ontouchend':'onTouchEnd','ondragstart':'onDragStart','onloadeddata':'onLoadedData','oncanplay':'onCanPlay','ontimeupdate':'onTimeUpdate','oncontextmenu':'onContextMenu','ondblclick':'onDoubleClick','onclick':'onClick','onscroll':'onScroll','onwheel':'onWheel','onload':'onLoad','onerror':'onError','oninput':'onInput','onchange':'onChange','onfocus':'onFocus','onblur':'onBlur','onended':'onEnded','onsubmit':'onSubmit'})

class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.children = tag, attrs, parent, []

class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('#root', [], None); self.cur = self.root
    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur); self.cur.children.append(n)
        if tag not in VOID: self.cur = n
    def handle_startendtag(self, tag, attrs):
        n = Node(tag, attrs, self.cur); self.cur.children.append(n)
    def handle_endtag(self, tag):
        c = self.cur
        while c is not self.root and c.tag != tag: c = c.parent
        if c is not self.root: self.cur = c.parent
    def handle_data(self, d):
        self.cur.children.append(d)
    def handle_comment(self, d): pass

HOLE = re.compile(r'\{\{\s*([A-Za-z_$][\w$.]*)\s*\}\}')

def expr(path, loops):
    head = path.split('.')[0]
    return path if head in loops else 'v.' + path

def value_js(s, loops):
    """attribute/text value with holes -> JS expression"""
    s = fix_text(s)
    m = HOLE.fullmatch(s.strip())
    if m: return expr(m[1], loops)
    if not HOLE.search(s): return json.dumps(s)
    out = '`'; last = 0
    for m in HOLE.finditer(s):
        out += s[last:m.start()].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
        out += '${' + expr(m[1], loops) + '}'
        last = m.end()
    out += s[last:].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${') + '`'
    return out

def style_obj(s, loops):
    parts = []
    depth = 0; buf = ''
    for ch in s:
        if ch == '(': depth += 1
        if ch == ')': depth -= 1
        if ch == ';' and depth == 0: parts.append(buf); buf = ''
        else: buf += ch
    parts.append(buf)
    items = []
    for d in parts:
        if ':' not in d or not d.strip(): continue
        k, v = d.split(':', 1); k = k.strip(); v = v.strip()
        if k.startswith('--'): key = json.dumps(k)
        else:
            k2 = k
            if k2.startswith('-webkit-'): k2 = 'Webkit-' + k2[8:]
            elif k2.startswith('-moz-'): k2 = 'Moz-' + k2[5:]
            elif k2.startswith('-ms-'): k2 = 'ms-' + k2[4:]
            key = re.sub(r'-([a-zA-Z])', lambda m: m[1].upper(), k2)
        imp = v.endswith('!important')
        items.append(f'{key}: {value_js(v, loops)}')
    return '{{' + ', '.join(items) + '}}'

def attr_name(tag, a):
    if a.startswith('aria-') or a.startswith('data-'): return a
    if a in EVMAP: return EVMAP[a]
    if a in ATTR: return ATTR[a]
    if a in SVG_ATTRS: return SVG_ATTRS[a]
    if a == 'xlink:href': return 'xlinkHref'
    if '-' in a: return re.sub(r'-([a-z])', lambda m: m[1].upper(), a)
    return a

CSS = []
def emit(n, loops, ind=''):
    if isinstance(n, str):
        t = n
        if not t: return ''
        if t.strip() == '':
            return '{" "}' if ('\n' not in t or True) else ''
        t = re.sub(r'\s*\n\s*', ' ', t)
        t = fix_text(t)
        out = []; last = 0
        for m in HOLE.finditer(t):
            if m.start() > last: out.append('{' + json.dumps(t[last:m.start()]) + '}')
            out.append('{' + expr(m[1], loops) + '}')
            last = m.end()
        if last < len(t): out.append('{' + json.dumps(t[last:]) + '}')
        return ''.join(out)
    tag = n.tag
    if tag == 'helmet':
        for c in n.children:
            if isinstance(c, Node) and c.tag == 'style':
                CSS.append(''.join(x for x in c.children if isinstance(x, str)))
        return ''
    if tag in ('x-dc', '#root'):
        return ''.join(emit(c, loops, ind) for c in n.children)
    if tag in ('script', 'link', 'title', 'meta'): return ''
    if tag == 'sc-for':
        a = dict(n.attrs); lst = HOLE.fullmatch(a['list'].strip())[1]; var = a.get('as', 'item')
        inner = ''.join(emit(c, loops | {var}, ind) for c in n.children)
        return '{(' + expr(lst, loops) + ' || []).map((' + var + ', ' + var + '__i) => (<React.Fragment key={' + var + '__i}>' + inner + '</React.Fragment>))}'
    if getattr(n, 'drop', False): return ''
    jt = SVG_TAGS.get(tag, tag)
    attrs = []
    for k, v in n.attrs:
        if k.startswith('hint-'): continue
        name = attr_name(tag, k)
        if v is None:
            attrs.append(name); continue
        if name == 'style':
            attrs.append('style=' + style_obj(v, loops)); continue
        if name == 'href' and tag == 'a':
            vv = fix_text(v)
            attrs.append(f'href={{{value_js(v, loops)}}}'); continue
        if name in ('muted', 'autoPlay', 'loop', 'playsInline', 'controls', 'disabled', 'hidden', 'draggable') and v in ('', name.lower(), 'true'):
            attrs.append(f'{name}={{true}}') if name != 'draggable' else attrs.append('draggable="true"'); continue
        attrs.append(f'{name}={{{value_js(v, loops)}}}')
    if tag == 'video' and not any(a.startswith('muted') for a in attrs): pass
    inner = ''.join(emit(c, loops, ind) for c in n.children)
    a = (' ' + ' '.join(attrs)) if attrs else ''
    if tag in VOID or (not inner and tag in set(SVG_TAGS.values()) | set(SVG_TAGS)):
        return f'<{jt}{a} />'
    if tag == 'video':
        return f'<{jt}{a}>{inner}</{jt}>'
    return f'<{jt}{a}>{inner}</{jt}>'

def convert(path, name, overrides=None, extra_logic=''):
    src = open(path).read()
    si = src.index('<script type="text/x-dc" data-dc-script')
    tpl = src[:si]
    props_m = re.search(r'data-props=(["\'])(.*?)\1>', src[si:si+20000], re.S)
    props = json.loads(html.unescape(props_m.group(2))) if props_m else {}
    defaults = {k: v.get('default') for k, v in props.items() if not k.startswith('$') and isinstance(v, dict)}
    defaults.update(overrides or {})
    code = src[si:]; code = code[code.index('>') + 1:]; code = code[:code.rindex('</script>')]
    code = fix_text(code)
    p = P(); p.feed(tpl[tpl.index('<body>') + 6:] if '<body>' in tpl else tpl)
    # drop the viewport switcher pill
    def walk(n):
        for c in n.children:
            if isinstance(c, Node):
                if c.tag == 'sc-for' and dict(c.attrs).get('list', '').strip() in ('{{ widths }}',):
                    c.parent.drop = True
                walk(c)
    walk(p.root)
    CSS.clear()
    jsx = emit(p.root, frozenset())
    css = fix_text('\n'.join(CSS))
    css = re.sub(r'@font-face\{font-family:Gelica;[^}]*\}\n?', '', css)
    css = re.sub(r'/\* Type: Public Sans[^*]*\*/\n?', '', css)
    code = code.replace('class Component extends DCLogic', 'class Logic extends React.Component<any, any>')
    out = f'''// @ts-nocheck
"use client";
// Generated from the jofo.design canvas artboard {path.split('/')[-1]} by tools/canvas-port/dc2tsx.py.
// The template and logic are kept as the canvas had them, so the canvas and the site stay in step.
import React from "react";
import {{ viewportBridge }} from "./viewport";

const CSS = {json.dumps(css)};

{code}

{extra_logic}

const DEFAULTS = {json.dumps(defaults, indent=2)};

class {name}Page extends viewportBridge(Logic) {{
  static defaultProps = DEFAULTS;
  render() {{
    const v = this.renderVals();
    return (
      <>
        <style dangerouslySetInnerHTML={{{{ __html: CSS }}}} />
        {jsx}
      </>
    );
  }}
}}

export default {name}Page as unknown as React.ComponentType;
'''
    return out

if __name__ == '__main__':
    path, name, outp = sys.argv[1:4]
    ov = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}
    open(outp, 'w').write(convert(path, name, ov))
    print(outp)
