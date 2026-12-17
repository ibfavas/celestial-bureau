<div align="center">

# The Celestial Bureau

### An archive of imperfections

My cybersecurity portfolio, built as a mountain archive you walk through by scrolling.
A manuscript leaves a scholar's desk, crosses a ravine, passes review and observation,
and comes back repaired. Nothing is beyond revision.

![The Scholar's Terrace, where the route begins](docs/screenshots/01-scholars-terrace.jpg)

</div>

## What this is

I am Mohammad Favas S, a security researcher from Kerala. My work covers vulnerability
research in Python libraries, detection engineering, application security testing and
Linux hardening. A plain list of that work would have been easier to build. I wanted the
portfolio itself to show how I think about systems, so the site is a place instead of a
page.

Scrolling moves a camera along a fixed route through an ancient Chinese mountain
archive at first light. Each stop on the route holds one part of my work. The Court of
Imperfections holds my CVE research inside a package cabinet you can open. The
Observatory holds a threat intelligence pipeline. The Pavilion holds the tools I have
built. Clicking an object in the world opens the evidence behind it, and every clickable
object also has a named HTML control, so nothing depends on guessing where to click.

If you would rather just read, Read Mode at `/read` presents the same records as a
document with no WebGL at all. Technical articles live at `/writeups`. Both views read
from the same content files, so they cannot drift apart.

## The world

The setting is written down in [WORLD-BIBLE.md](WORLD-BIBLE.md), and I treated it like a
survey document. The estate has real coordinates in metres, walking surfaces at measured
elevations, a bridge with a 0.94 m rail, a gate passage 3.4 m wide, and steps with
150 mm risers. The camera follows authored tracks with holds at each landing. There is
no free orbit and no camera roll. Motion is reserved for wind, paper, hinged doors and
the evidence panels.

```mermaid
flowchart LR
    A["00 Scholar's Terrace<br/>0% · the open scroll"] --> B["01 Heavenly Gate<br/>15% · bridge and plaque"]
    B --> C["02 Court of Imperfections<br/>29% · package cabinet"]
    C --> D["03 Observatory<br/>46% · armillary"]
    D --> E["04 Unbroken Wall<br/>59% · the watch"]
    E --> F["05 Pavilion of Heavenly Crafts<br/>72% · workbench"]
    F --> G["06 Library of Forgotten Knowledge<br/>86% · folios"]
    G --> H["07 Restoration<br/>100% · return view"]
```

| Scroll | Place | What it holds | Light |
| --- | --- | --- | --- |
| 0% | Scholar's Terrace | Introduction and the journey map | Mist, warm edge |
| 15% | Heavenly Gate | The crossing into the archive | Diffuse sun |
| 29% | Court of Imperfections | CVE research in the package cabinet | Lattice side light |
| 46% | Observatory of Ten Thousand Signals | Threat intelligence pipeline | Open fill |
| 59% | Unbroken Wall | Detection work and the watch | Raking light |
| 72% | Pavilion of Heavenly Crafts | Tools on the workbench | Warm bounce |
| 86% | Library of Forgotten Knowledge | Writeups and records | Evening |
| 100% | Restoration | The manuscript returned, ink complete | Quiet sky |

The palette is soot ink, seal red, jade, oiled wood, patinated bronze and silk paper.
Fraunces carries the names, Inter carries the reading text, and a monospace face carries
the evidence. One vermilion mountain seal marks the archive.

## Screenshots

| | |
| --- | --- |
| ![Heavenly Gate](docs/screenshots/02-heavenly-gate.jpg) | ![Court of Imperfections](docs/screenshots/03-court-of-imperfections.jpg) |
| The Heavenly Gate, doors swinging inward as you cross | The Court of Imperfections and its package cabinet |
| ![Observatory](docs/screenshots/04-observatory.jpg) | ![Unbroken Wall](docs/screenshots/05-unbroken-wall.jpg) |
| The Observatory of Ten Thousand Signals | The Unbroken Wall at raking light |
| ![Pavilion of Heavenly Crafts](docs/screenshots/06-pavilion-of-crafts.jpg) | ![Library of Forgotten Knowledge](docs/screenshots/07-library.jpg) |
| The Pavilion of Heavenly Crafts | The Library of Forgotten Knowledge |
| ![Restoration](docs/screenshots/08-restoration.jpg) | ![Read Mode](docs/screenshots/10-read-mode.jpg) |
| Restoration, the return view at dusk | Read Mode, the same records without WebGL |

<p align="center">
  <img src="docs/screenshots/09-mobile-gate.jpg" width="300" alt="The Heavenly Gate on a phone">
  <br>
  <em>Portrait shifts the eye toward the instrument and widens the vertical field of view.</em>
</p>

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| UI | React 19.3.1 | Owns the readable document, controls and input |
| 3D | Three.js 0.187.0 | One WebGL2 canvas, loaded on demand |
| Language | TypeScript 7.0.2 | The shot registry and content records are typed |
| Build | Vite 8.4.2 | Dev server, production bundle, route generation |
| Lint | Oxlint 1.97.0 | Fast checks over `src` and `tests` |
| Tests | Node test runner, Python Playwright | Route tests plus real Chromium checks |
| Instruments | Blender 5.2.5 | Source models exported to Meshopt GLB |
| Textures | Poly Haven CC0 scans | Timber, granite, plaster, roof tile, fabric |

No physics engine and no post-processing stack. The look comes from geometry, scanned
materials, one shadow-casting sun, a lantern light and height-weighted fog.

## How it works

```mermaid
flowchart TD
    subgraph content["Content, shared by both views"]
        C1["src/content<br/>records and articles"]
    end
    subgraph reader["Read Mode"]
        R1["src/reader<br/>React document"]
    end
    subgraph world["Cinematic route"]
        W1["src/world/route.ts<br/>camera tracks and holds"]
        W2["src/world<br/>cells, materials, light"]
        W3["public/world<br/>GLB instruments, WebP maps"]
    end
    C1 --> R1
    C1 --> W2
    W1 --> W2
    W3 --> W2
    S["Native scroll, 30 viewport track"] --> W1
    W2 --> CV["Single WebGL2 canvas"]
```

React renders the document and the controls. The Three.js module is imported lazily and
owns the only canvas, the camera and the frame loop. Scrolling is native. The page is a
30-viewport track, progress is measured against the scrollable height, and each section
starts at its authored landing. Wheel and touch input are never intercepted.

The estate is built in spatial cells. Static geometry is merged by material inside each
cell, foliage is instanced, and cells warm up during idle time as you approach them, so
the first view stays light and later stops are ready before you arrive. The opening
waits for textures, shader preparation and the first successful camera draw before it
reveals the scene. If WebGL fails, the context is lost, or you prefer reduced motion,
the site falls back to the readable document.

Quality adapts to the device. Pixel ratio starts at up to 1.5 on desktop and 1.2 on
narrow screens, then steps down under sustained slow frames. Ambient motion runs on a
shared clock at a capped rate, and hidden tabs suspend rendering entirely. My budgets
were under 150 draw calls and 200k visible triangles per shot, with the initial scene
kept around 3 to 5 MB.

## How I built it

I started with the asset library, before any modelling. I set up Blender asset browser
libraries for Poly Haven, ambientCG and this project, downloaded a starter set of CC0
scans at 2K, and built twelve materials from them, including a procedural jade and an
aged parchment. Every source is recorded with its URL, so the licensing is never a
guess.

The world came next, on paper first. The World Bible fixed the site plan, elevations,
camera anchors and palette before the estate was modelled, which kept later decisions
honest. Most of the architecture is procedural Three.js geometry written for this
project: the gate, bridge, court, ridge, interiors and props are generated in code and
merged into batches. Two instruments deserved real modelling, so I built the equatorial
and the transit in Blender and exported them as Meshopt-compressed GLB files. Together
they weigh about 612 KB.

Then I worked in passes. An environmental pass filled out the estate beyond the first
three stops. A finishing pass fixed drifting shadow direction, flat wood grain and
uniform fog, and gave the route one sun and a morning-to-dusk arc. A refinement pass
worked on fog near the lens, material roughness from the scans, and small details like
the ink that develops on the manuscript as you approach the return desk. The last pass
was release hardening: staged GPU preparation, adaptive resolution, a real 404 page,
security headers and versioned asset URLs.

Verification ran alongside every pass. Playwright drives Chromium through the route,
the cabinet, the bench objects, keyboard and touch input, history behavior and the
WebGL failure paths. A clearance harness samples thousands of camera eye positions and
checks that no surface comes within 18 cm of the lens. Responsive checks cover desktop,
tablet, phone portrait and a desktop-site approximation on a phone.

## Skills and MCP servers

I keep the agent skills used on this project in [skills/](skills/), with a note on where
each one was used. The design critique skill shaped the interface passes. The humanizer
skill was applied to this README. Playwright, through its MCP server and the Python
library, ran the browser verification. Blender's MCP server was available for the
instrument work, and the exports were finished with headless Blender scripts in
[scripts/](scripts/). A local code graph (graphify) is rebuilt on every commit through a
git hook. Its output stays on my machine and is never pushed.

## Run locally

You need Node.js and npm. I tested with Node.js 26.14. The web assets are included, so
running the site needs no Blender setup.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Useful routes are `/` for the cinematic route, `/read`
for Read Mode and `/writeups` for the articles.

```sh
npm test          # route tests
npm run lint      # oxlint over src and tests
npm run build     # typecheck, then production build into dist/
npm run preview   # serve the production build locally
```

With Chromium and Python Playwright installed, `python tests/browser.py` and
`python tests/reader.py` run the browser checks against a fresh preview. They save
captures into a local `artifacts/` folder, which git ignores.

## Project structure

```
celestial-bureau/
  WORLD-BIBLE.md      the setting, site plan and camera route
  src/
    content/          records and articles shared by both views
    world/            Three.js estate, route, light and interactions
    reader/           Read Mode components
  public/
    world/            GLB instruments and WebP material maps
    fonts/            Fraunces and Inter, with license
  art/                Blender sources for the two instruments
  scripts/            asset export and production build tools
  tests/              route tests and Playwright checks
  skills/             agent skills used on this project
  docs/screenshots/   the images in this README
```

## Credits

Materials and environment lighting come from [Poly Haven](https://polyhaven.com/) under
[CC0](https://polyhaven.com/license): dark wood, lacquered cherry, quatrefoil jacquard,
granite, mossy stone, plaster, roof tiles, weathered metal, forest ground and the
Kloofendal misty morning HDRI. Fraunces and Inter are bundled under the SIL Open Font
License, with the notice in [public/fonts/OFL.txt](public/fonts/OFL.txt). The valley
panorama, maple foliage and armillary plate were generated for this project. The
architecture, instruments, seal and scroll artwork are my own work for this site.

The portfolio content, including my resume and articles, is mine. Please do not reuse
the personal records. The code and world are here to read and learn from.
