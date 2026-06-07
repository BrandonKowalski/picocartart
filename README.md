# picocartart cover converter

A fully client-side single-page app that converts a PNG/JPG into a
128×96, 8 bpp (256-color) `.bmp` cover image. Only the top-left 106×96
pixels are used; the right 22 columns are black padding.

## How it works

1. Upload a PNG or JPG.
2. Crop it (locked to the 106:96 aspect ratio).
3. The image is quantized to 255 colors (plus a reserved black at index 0),
   optionally Floyd–Steinberg dithered, padded to 128×96, and encoded as an
   8 bpp BMP.
4. Download `cover.bmp`.

No data leaves your browser.

## Develop

```bash
bun install
bun run dev
```

## Build

```bash
bun run build
```

## Deploy

Pushing to `main` builds and deploys to GitHub Pages via
`.github/workflows/deploy.yml`. In the repo settings, set
**Settings → Pages → Build and deployment → Source = GitHub Actions**.
The Vite `base` is `/picocartart/`; if the repo is named differently,
update `base` in `vite.config.ts` to match.
