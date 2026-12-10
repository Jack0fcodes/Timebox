# Timebox

A React-based calendar and task planner built with Vite.

## Requirements

- Node.js 18.18+ (or a compatible newer LTS release)
- npm

## Getting started

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Deployment (GitHub Pages)

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the Actions tab). The workflow builds and publishes the app.
4. The site URL will be `https://jack0fcodes.github.io/Timebox/` after the first successful deployment.

## Progressive Web App

Timebox includes a web app manifest, install icons, and a service worker for app-shell caching. Deploy it to an HTTPS origin to enable installation.

On iPad, open the deployed site in Safari, tap **Share**, choose **Add to Home Screen**, keep **Open as Web App** enabled if shown, then tap **Add**.

Offline support currently covers the app shell and previously fetched same-origin assets. Task persistence and offline data synchronization are not included yet.

## Project structure

```text
Timebox/
├── index.html
├── package.json
├── README.md
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icons/
│       ├── timebox-192.png
│       └── timebox-512.png
└── src/
    ├── main.jsx
    ├── styles.css
    └── TimeboxCalendar.jsx
```
