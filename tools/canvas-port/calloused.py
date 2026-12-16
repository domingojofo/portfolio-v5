# "You're in calloused hands" work reveal (Jofo, Dec 16): the canvas's You're in words are swapped for the
# CallousedHands scene (src/v5/CallousedHands.tsx), the stage gets longer for it, and the pixel dissolve into the
# footer moves to the end of it. Applied to the generated HomePage.tsx by build_all.py, and safe to run on it again.
import re, sys

STAGE_H = '7200px'


def patch(out):
    if 'CallousedHands' in out and 'data-ch-stage' in out:
        return out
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
