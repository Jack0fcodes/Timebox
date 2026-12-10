# Timebox

A React-based calendar and task planner.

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

## Project structure

```text
Timebox/
├── index.html
├── package.json
├── README.md
└── src/
    ├── main.jsx
    ├── styles.css
    └── TimeboxCalendar.jsx
```

The calendar component is kept in `src/TimeboxCalendar.jsx`; the entry point and global browser styles are separated for a standard Vite + React setup.
