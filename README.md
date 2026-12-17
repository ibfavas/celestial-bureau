# The Celestial Bureau

Mohammad Favas S’s cybersecurity portfolio brings together vulnerability research, detection engineering, infrastructure hardening and security tools.

The cinematic experience at `/` follows a manuscript through eight locations in a mountain archive. Read Mode at `/read` presents the same work without WebGL. Technical articles are available at `/writeups`. See the [World Bible](WORLD-BIBLE.md) for the setting and camera route.

## Run locally

Use Node.js and npm. The project was tested with Node.js 26.14.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The web assets are included, so running the site requires no Blender setup.

## Test and build

```sh
npm test
npm run lint
npm run build
npm run preview
```

The build checks TypeScript and writes the static site to `dist/`. With Chromium and Python Playwright installed, run `python tests/browser.py` and `python tests/reader.py` separately after building. Each starts its own preview and saves captures locally in `artifacts/`.

## Project structure

- [Content](src/content/) supplies both views with the same portfolio records and articles.
- [World](src/world/) contains the Three.js scenes, camera route and interactions.
- [Reader](src/reader/) contains the React components for Read Mode.
- [Artwork](art/) contains the Blender sources for the two instruments. [Scripts](scripts/) contains asset export and production build tools.

## Credits

The materials and environment lighting use [Poly Haven](https://polyhaven.com/) assets under [CC0](https://polyhaven.com/license). [Fraunces and Inter](public/fonts/OFL.txt) are bundled under the SIL Open Font License. The valley, maple foliage and armillary illustration were generated for this project.

<details>
<summary>Poly Haven sources</summary>

- [Dark wood](https://polyhaven.com/a/dark_wood), [lacquered cherry](https://polyhaven.com/a/lacquered_cherry_wood) and [quatrefoil jacquard](https://polyhaven.com/a/quatrefoil_jacquard_fabric)
- [Granite](https://polyhaven.com/a/granite_wall), [mossy stone](https://polyhaven.com/a/mossy_stone_wall), [plaster](https://polyhaven.com/a/grey_plaster) and [roof tiles](https://polyhaven.com/a/grey_roof_tiles)
- [Weathered metal](https://polyhaven.com/a/green_metal_rust), [forest ground](https://polyhaven.com/a/forest_ground_04) and [Kloofendal misty morning](https://polyhaven.com/a/kloofendal_misty_morning)

</details>
