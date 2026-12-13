# Canvas port

The redesign pages in `src/v5/` are generated from the artboards on the "jofo.design canvas"
(Home-Prototype, About-Template, Nav-Prototype = Anchorage, Chipp-, Oamo-, ElevenLabs-Template).

    CANVAS_DIR=/path/to/canvas/project python3 tools/canvas-port/build_all.py

`dc2tsx.py` turns one artboard's template into JSX and keeps its logic class as is; `build_all.py`
patches the fixed 1440x900 frame to the browser window and writes the six pages.
`blobmap.txt` maps canvas uploads to files in `public/`.
