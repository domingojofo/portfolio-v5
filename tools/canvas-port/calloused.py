# "You're in calloused hands" work reveal (Jofo, Dec 16): the canvas's You're in words are swapped for the
# CallousedHands scene (src/v5/CallousedHands.tsx), the stage gets longer for it, and the pixel dissolve into the
# footer moves to the end of it. Applied to the generated HomePage.tsx by build_all.py, and safe to run on it again.
import re, sys

STAGE_H = '3600px'


def patch(out):
    if 'data-ch-stage' not in out:
        out = structure(out)
    # the stage pins when the ElevenLabs row is almost out of view (70% of its strip above the screen), and the dark
    # comes up over what's left of it (Jofo, Dec 17: faster, dark only once ElevenLabs is nearly gone)
    out = re.sub(r'"youreInTrigger": [-\d.]+', '"youreInTrigger": 0.7', out, count=1)
    out = re.sub(r'"youreInPrefade": [-\d.]+', '"youreInPrefade": 0.2', out, count=1)
    # ...and keeps fading under the scene's rising dark for youreInPrefadeEnd of a screen after the stage pins
    if 'youreInPrefadeEnd' not in out:
        out, n = re.subn(r'b = Math\.max\(a \+ 1, st\.offsetTop\)',
                         "b = Math.max(a + 1, st.offsetTop + sc.clientHeight * this.num('youreInPrefadeEnd', 0.2))", out)
        assert n == 1, 'prefade end'
    out = out.replace("this.num('youreInPrefadeEnd', 0.6))", "this.num('youreInPrefadeEnd', 0.2))")
    out = re.sub(r'"dissolveStart": [\d.]+,', '"dissolveStart": 0.7,', out, count=1)
    out = re.sub(r'"dissolveLength": [\d.]+,', '"dissolveLength": 0.26,', out, count=1)
    # the home nav's About item is a button that set window.location; it now asks NavLeave (src/v5/NavLeave.tsx) to
    # stagger the nav out first
    out = out.replace("go: () => { window.location.href = '/about'; } }", "go: () => { window.dispatchEvent(new CustomEvent('v5:leave', { detail: '/about' })); } }")
    # the stage length, also on a page that was patched before
    out = re.sub(r'(data-ch-stage=\{"1"\} aria-label=\{"You\'re in, then the footer"\} style=\{\{height: ")\d+px"', r'\g<1>' + STAGE_H + '"', out)
    # the layer appears at once: its own background starts clear and darkens with the scroll
    out = re.sub(r'"youreInFade": [-\d.]+', '"youreInFade": 0.01', out, count=1)
    return out


def structure(out):
    out = out.replace('import { viewportBridge } from "./viewport";',
                      'import { viewportBridge } from "./viewport";\nimport CallousedHands from "./CallousedHands";', 1)
    # the stage: longer, and marked so the scene can find it
    out, n = re.subn(r'<section ref=\{v\.refStage\} aria-label=\{"You\'re in, then the footer"\} style=\{\{height: "\d+px"',
                     '<section ref={v.refStage} data-ch-stage={"1"} aria-label={"You\'re in, then the footer"} style={{height: "' + STAGE_H + '"', out)
    assert n == 1, 'stage'
    # the words: the scene replaces the canvas's two-line h2
    out, n = re.subn(r'(<section ref=\{v\.setYiSec\}[^>]*>)\{" "\}<div aria-hidden=\{"true"\}.*?</div>\{" "\}<h2 .*?</h2>',
                     r'\1{" "}<CallousedHands />', out, count=1, flags=re.S)
    assert n == 1, 'words'
    # the dissolve starts where the scene ends, and takes a shorter share of the (longer) stage
    out = out.replace("(p - this.num('dissolveStart', 0.62)) / 0.32)", "(p - this.num('dissolveStart', 0.82)) / this.num('dissolveLength', 0.16))")
    out = re.sub(r'"dissolveStart": [\d.]+,', '"dissolveStart": 0.82,\n  "dissolveLength": 0.16,', out, count=1)
    # the scene brings its own entrance, so the layer only fades in (no per-frame re-render of the old gradient)
    out = re.sub(r'"youreInStyle": "[^"]*"', '"youreInStyle": "Fade"', out, count=1)
    return out


if __name__ == '__main__':
    p = sys.argv[1]
    s = patch(open(p).read())
    open(p, 'w').write(s)
