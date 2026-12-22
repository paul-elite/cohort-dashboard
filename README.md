# Design Tales

The Design Tales site and cohort dashboard: [designtales.dev](https://designtales.dev).

- **Public pages**: the front page (the Design Tales publication), guides and handbooks, sign-up.
- **Dashboard** (`/dashboard`): sessions, calendar, recordings, resources, letters, to-dos, tools, profile and settings.
- **Admin** (`/admin`): cohorts, students, sessions, resources, recordings and settings. Only emails on the admins list can sign in.

Built with Vite + React. It runs as a Cloudflare Worker (`worker/index.js`) with a D1 database (`cohort`), class
recordings in R2, and payments through Bachs.

## Run it on your machine

```bash
npm install
npm run dev
```

Open http://localhost:5173/dashboard. In development the dashboard reads the live site's public content and shows you
as a signed-in Cohort 3 student, so you can work on the interface without a database or an account. Signing in,
payments and anything that writes data only work on the live site.

## Where things are

| | |
|---|---|
| `src/App.jsx` | the dashboard: views, sidebar, search, the details panel |
| `src/Workspace.jsx` | the shell: sidebar, top bar, search overlay, details panel |
| `src/ItemCard.jsx`, `src/item-card.css` | the card used for every list (resources, letters, recordings) |
| `src/workspace.css`, `src/dark-auto.css` | dashboard styles; dark mode lives in `dark-auto.css` |
| `src/navArt.js`, `src/Settings.jsx` | sidebar icons (from Figma) and the Settings panel |
| `src/admin/` | the admin pages |
| `worker/index.js` | the API, sign-in, payments and emails |
| `d1/` | database migrations |

Design files: the "AI for Designers cohort page" Figma file.

## Making changes

Work on a branch and open a pull request against `main`. Paul reviews and deploys (`npm run build && npx wrangler deploy`).

House rules for the interface: the app is black and grey (colour only where it's been asked for), nothing sits above a
page or card title, and new lists use the shared card (`ItemCard`).
