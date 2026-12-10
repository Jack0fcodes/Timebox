# Timebox

A standalone, Board-style HTML progressive web app for calendar and task planning.

## Run the app

No local installation or build step is needed. Open:

https://jack0fcodes.github.io/Timebox/

## GitHub Pages

The app is served directly from the repository's root `index.html`. Keep GitHub Pages set to **Deploy from a branch → main → / (root)** in **Settings → Pages**.

## Add to iPad Home Screen

1. Open the site in Safari.
2. Tap **Share**.
3. Choose **Add to Home Screen**.
4. Keep **Open as Web App** enabled if shown, then tap **Add**.

## App files

- `index.html` — complete app interface and app logic.
- `manifest.webmanifest` — PWA name, display mode, and icons.
- `sw.js` — service worker and app-shell caching.
- `public/icons/` — Home Screen icons.

The HTML uses React from a CDN, as the Board app does. Babel Standalone transforms the embedded JSX in the browser; no Vite build or npm installation is required.
