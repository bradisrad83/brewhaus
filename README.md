# Brewhaus

A brewery browser built with Vue 3 and the [Open Brewery DB](https://www.openbrewerydb.org/) API. Browse thousands of breweries across the US, filter by name, city, state, or type, save favorites, and find breweries near you.

---

## Features

- **Brewery listing** with infinite scroll
- **Filters** — name, city, state, and brewery type, all composable
- **Active filter chips** — dismissible per-filter with a clear all option
- **Filter state persisted in the URL** — shareable links, back button restores your search
- **Near Me** — geolocation sorts results by distance
- **Favorites** — heart any brewery, persisted to localStorage, filterable
- **Feeling Lucky?** — navigates to a random brewery
- **Detail page** — full info panel, embedded Google Map, share button
- **Toast notifications** — feedback for copy, errors, and geolocation events
- **Responsive grid** — 3 columns on desktop, 2 on tablet, 1 on mobile
- **Keyboard accessible** — all interactive elements reachable and operable via keyboard

---

## Tech Stack

- [Vue 3](https://vuejs.org/) — Composition API with `<script setup>`
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Vue Router](https://router.vuejs.org/)
- [Pinia](https://pinia.vuejs.org/) — state management (favorites + toasts)
- Plain CSS with custom properties — no UI framework
- Native `fetch` API — no Axios

---

## Getting Started

### Prerequisites

- Node.js `>= 18`
- npm `>= 9`

### Install and run

```bash
# Clone the repo
git clone <your-repo-url>
cd brewhaus

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

### Other commands

```bash
# Type-check and build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## Project Structure

```
src/
├── components/         # Reusable UI components
│   ├── AppContainer.vue
│   ├── BreweryCard.vue
│   ├── EmptyState.vue
│   ├── ErrorState.vue
│   ├── LoadingSpinner.vue
│   ├── MapEmbed.vue
│   ├── NavBar.vue
│   ├── ToastStack.vue
│   └── TypeBadge.vue
├── pages/              # Route-level pages
│   ├── HomePage.vue
│   └── BreweryDetailPage.vue
├── services/           # API service layer
│   ├── apiClient.ts
│   └── breweryService.ts
├── stores/             # Pinia stores
│   ├── favorites.ts
│   └── toast.ts
├── types/              # TypeScript interfaces
│   └── brewery.ts
├── router/             # Vue Router configuration
│   └── index.ts
├── App.vue
├── main.ts
└── style.css
```

---

## API

Powered by the [Open Brewery DB API](https://www.openbrewerydb.org/) — free, no authentication required.
