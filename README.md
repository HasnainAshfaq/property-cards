# Property Cards

A small property-listings app: a vanilla JS frontend with live search, served by a Node/Express API.

![Property listings](docs/home.png)

## Quick start

```bash
npm install
npm start
```

Open http://localhost:3000. Requires Node 18+. No build step, no frontend dependencies.

`npm run dev` runs the same server with `--watch` for auto-restart during development.

## Features

### Frontend

- **Property cards** — name, location, and locale-formatted price (`Intl.NumberFormat`), with a colored gradient placeholder standing in for the listing photo.
- **Live search** — debounced at 120 ms, matches against name *or* location, highlights the matched substring in each result, and keeps a live result count (`2 of 5 properties`).
- **Shareable search** — the query can be passed in the URL (`/?q=port`), so a filtered view can be linked directly.
- **Empty state** — a proper "no results" view with the searched term echoed back and a one-click reset, instead of a silently blank grid.
- **Keyboard support** — `/` focuses the search field from anywhere, `Esc` clears it.

![Live search with highlighting](docs/search.png)

### Accessibility & robustness

- Semantic markup; cards are a `<ul>` rendered from a `<template>` element.
- The result count uses `aria-live="polite"` so screen readers announce filter changes.
- Match highlighting is built with DOM nodes (`<mark>`), never string-concatenated `innerHTML` — no XSS surface even if listing data becomes user-supplied.
- Card animations are disabled under `prefers-reduced-motion`.
- If the API is unreachable, the UI reports it rather than failing silently.

## API

The Express server hosts the static frontend and exposes two JSON routes.

| Method | Route    | Success | Description                            |
| ------ | -------- | ------- | -------------------------------------- |
| GET    | `/items` | `200`   | All properties, as `{ "data": [...] }` |
| POST   | `/items` | `201`   | Create a property; returns the created item with its assigned `id` |

### `POST /items`

Request body:

```json
{ "name": "Lakeside Manor", "location": "Austin, Texas", "price": 720000 }
```

All three fields are validated: `name` and `location` must be non-empty strings, `price` a non-negative finite number. Invalid input returns `400` with every failing rule listed:

```json
{ "errors": ["name is required", "price must be a non-negative number"] }
```

Example:

```bash
curl -X POST http://localhost:3000/items \
  -H "Content-Type: application/json" \
  -d '{"name":"Lakeside Manor","location":"Austin, Texas","price":720000}'
```

Data is held in memory; restarting the server resets it to the five seed listings.

## Project structure

```
server.js          Express app — static hosting, GET/POST /items, validation
public/
  index.html       Page markup, card <template>
  styles.css       Design tokens (CSS custom properties), card grid, search UI
  app.js           Fetch, render, debounced filtering, safe highlighting
docs/              README screenshots
```

## Design decisions

- **No framework, no build step.** The brief asked for vanilla JS, so it stays vanilla — one HTML file, one stylesheet, one script. Everything runs directly off `npm start`.
- **Client-side filtering.** With a dataset this size, filtering in the browser gives instant feedback and keeps the API surface minimal. If the dataset grew, the natural next step is a `?q=` parameter on `GET /items` — the frontend's fetch layer is already isolated in one function.
- **In-memory store.** Keeps the project runnable with zero setup. Persistence would only touch `server.js`; the route contracts wouldn't change.
- **Design tokens first.** Colors, radii, shadows, and type live in CSS custom properties, so the theme is adjustable in one place.
