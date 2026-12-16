import re, subprocess, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dc2tsx, calloused
SRC = os.environ.get('CANVAS_DIR', 'canvas/project') + '/'  # the canvas artboards (*.dc.html)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/v5/')
os.makedirs(OUT, exist_ok=True)
HIDE_OAMO = True
SOON = True  # every case study is coming soon for now (Jofo, Dec 13)  # Oamo is hidden on the site for now (Jofo, Dec 13)
PAGES = [('Home-Prototype.dc.html', 'Home'), ('About-Template.dc.html', 'About'), ('Nav-Prototype.dc.html', 'Anchorage'),
         ('Chipp-Template.dc.html', 'Chipp'), ('Oamo-Template.dc.html', 'Oamo'), ('ElevenLabs-Template.dc.html', 'ElevenLabs')]
for f, name in PAGES:
    s = open(SRC + f).read()
    n0 = len(s)
    # the canvas frame is a fixed 1440x900 box; on the site it is the viewport
    s = re.sub(r'(<div[^>]*style=")width: 1440px; height: 900px; position: relative;', r'\1position: fixed; inset: 0;', s, count=1)
    assert len(s) != n0, f + ' root'
    s = s.replace('style="position: absolute; left: 0; top: 0; width: 1440px; height: 900px; pointer-events: none"', 'style="position: absolute; left: 0; top: 0; width: 100vw; height: 100vh; pointer-events: none"')
    s = s.replace('style="position: sticky; top: 0; height: 900px; overflow: hidden"', 'style="position: sticky; top: 0; height: 100vh; overflow: hidden"')
    s = s.replace('* (1 / s - 1) * 1440', '* (1 / s - 1) * (this.state.vw || 1440)')
    s = s.replace('box.height / 900 || 1', '1')
    s = s.replace('stage.offsetHeight - 900', 'stage.offsetHeight - (this.scroller ? this.scroller.clientHeight : 900)')
    if "'/_blob/' + id" in s:
        import json
        bm = dict(l.split() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blobmap.txt')) if l.strip())
        s = s.replace("'/_blob/' + id", "(" + json.dumps({k: v for k, v in bm.items() if v.startswith('/v5/logos/')}) + ")[id]")
    s = s.replace("vw: 1440, guides: true }", "vw: 1440, guides: false }")  # the gutter guides were a prototype aid
    s = s.replace('bkTime() { try {', 'bkTime() { if (!this.state.mounted) return \'\'; try {')
    # Oamo is a page now: make its nav entry a link wherever it was a plain label
    s = s.replace('<span style="font-size: 12px; line-height: 24px; display: block; color: rgba(29,52,74,0.55)">Oamo</span>', '<a class="ct-top" href="Oamo-Template.dc.html" style="font-size: 12px; line-height: 24px; text-decoration: none; display: block; color: rgba(29,52,74,0.55)">Oamo</a>')
    tmp = '/tmp/port-' + f
    open(tmp, 'w').write(s)
    out = dc2tsx.convert(tmp, name)
    # Oamo is hidden on the site for now (Jofo, Dec 13): drop it from every nav, and skip its page
    out = re.sub(r'<div style=\{\{overflow: "hidden"(?:(?!<div).)*?\{"Oamo"\}</(?:a|span)></div>\{" "\}', '', out)
    out = out.replace("      { label: 'Oamo', href: '/' },\n", '')
    out = re.sub(r"\n\s*\['Oamo', '[0-9a-f]+', \d+, \d+\],", '', out)  # and from the logo wall
    if SOON:
        # Case studies are all "coming soon" for now (Jofo, Dec 13): nothing links to them. Nav and footer names stay
        # as plain text, work rows show the coming-soon chip, and /design/* redirects home (next.config.ts).
        out = re.sub(r'<a ([^>]*?)href=\{"/design/[^"]+"\}([^>]*)>(\{"[^"]*"\})</a>', r'<span \1\2>\3</span>', out)
        out = re.sub(r"link: '/design/[^']*', status: '[^']*'", "link: '', status: 'soon'", out)
        out = re.sub(r"href: '/design/[^']*'", 'href: undefined', out)
    if HIDE_OAMO and name == 'Oamo':
        continue
    if name == 'Home':
        out = calloused.patch(out)
    open(OUT + name + 'Page.tsx', 'w').write(out)
    print(name, len(out))
