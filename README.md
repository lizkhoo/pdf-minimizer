# PDF Minimizer

A client-side web app that converts images and PDFs into clean, minimized PDFs under 2MB. All processing happens in your browser — files never leave your device.

## Features

- **Drag and drop** — Upload images (JPG, PNG, WebP, HEIC) or PDFs
- **Multi-page preview** — See all pages before export
- **Black & white conversion** — Reformat to grayscale to reduce file size
- **Real-time size estimate** — See the resulting file size before download
- **Text preservation** — Machine-readable PDFs keep selectable text intact
- **No storage** — Nothing is uploaded or saved; 100% client-side

## Tech Stack

- React + Vite
- pdf.js (Mozilla) — PDF rendering
- pdf-lib — PDF creation
- heic2any — HEIC image support

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy

The `dist` folder is static. Deploy to any static host (Vercel, Netlify, GitHub Pages, etc.).
