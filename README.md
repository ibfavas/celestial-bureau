# The Celestial Bureau

Mohammad Favas S’s cinematic security portfolio. Local release candidate. See the [Phase 4 report and deployment instructions](FINAL-OPTIMIZATION-REPORT.md).

Run `npm ci` and `npm run dev` with a current Node installation (tested on 26.14). Open the printed loopback URL. Open `/read` for the recruiter-facing portfolio. Add `?debug` in development for the camera readout, scrubber and FOV trim. Use `/#gate`, `/#research` or `/#contact` for direct entry. Read mode works without a graphics context.

Start the next session with [PROGRESS.md](PROGRESS.md). See [the site plan](WORLD-BIBLE.md), [runtime decisions](ARCHITECTURE.md), [content inventory](CONTENT-MAP.md), and [asset provenance](ASSET-MANIFEST.md).

Run `npm test`, `npm run lint` and `npm run build`. With system Chromium and Python Playwright available, `python tests/browser.py` starts a temporary production preview and refreshes the evidence in `artifacts/slice`. Run `python tests/reader.py` to verify the portfolio and refresh the Read Mode screenshots. The local tests use temporary loopback ports.
