# Monument Studio

React and TypeScript landing page for the Monument Studio website prompt library.

## Development

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:8080. For production, run `npm run build`, then
`npm run preview` or `python3 server.py`.

## Source structure

- `src/components`: readable React sections, navigation, FAQ and demos.
- `src/motion`: scroll timelines and interaction animations with cleanup.
- `src/engine`: scene loading, rendering, materials and animation modules.
- `src/shaders`: GLSL shaders used by the scenes.
- `src/styles`: preserved visual styles and responsive rules.
- `public`: local fonts, images, models, textures and codecs. Demo media is currently empty.

The UI uses TypeScript. Custom rendering and motion modules use JavaScript;
third-party engines are installed through npm rather than copied into source.
External product and legal links are disabled until a domain is configured. No analytics is installed.

## Verification

```sh
npm run check:source
npm run build
npm run test:visual
npm run test:interactions
npm run check:release
```

Visual tests expect the production preview on port 5174 and the preserved reference
on port 8082. Start the preview with `npm run preview -- --port 5174`.
The local original backup is `artifacts/backups/before-react.tar.gz`; its
`visual-reference` directory can be served with Python's HTTP server on port 8082.

Reports are written to `artifacts/visual/report.json` and `artifacts/qa`.
The release check requires matching source fingerprints, a successful build,
desktop and mobile interaction tests, and all 22 screenshot checkpoints at least
98% matching. Screenshots use Chromium at 1440×900 and 375×812 with controlled
animation time. These checks measure those conditions, not every browser or
animation frame.

Requested branding changes are listed in `tools/expected-content-changes.json`.
The visual test applies those same changes to the reference DOM in memory before
comparison, so intentional copy, link and wordmark changes are distinguished from
layout regressions. The saved original reference remains unchanged.
